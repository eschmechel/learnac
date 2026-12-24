import { env, exports } from "cloudflare:workers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const SITE = "https://learnac.dev";
const STATE = "s".repeat(43);
const VERIFIER = "v".repeat(43);
const TX = `oauth_tx=${STATE}.${VERIFIER}`;

/** Stands in for github.com. Any URL not listed here throws, so no test can reach the network. */
function mockGitHub(token: () => Response, user: () => Response = () => Response.json({ id: 42, login: "octocat" })) {
	return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
		const url = String(input);
		if (url === "https://github.com/login/oauth/access_token") return token();
		if (url === "https://api.github.com/user") return user();
		throw new Error(`unexpected fetch: ${url}`);
	});
}

const goodToken = () => Response.json({ access_token: "gho_test", token_type: "bearer", scope: "" });

function get(path: string, cookie?: string) {
	return exports.default.fetch(
		new Request(SITE + path, { redirect: "manual", headers: cookie ? { Cookie: cookie } : {} }),
	);
}
const callback = (query: string, cookie: string | undefined = TX) => get(`/api/auth/callback?${query}`, cookie);
const users = async () => (await env.learnac.prepare("SELECT github_id, username FROM users").all()).results;

beforeEach(async () => {
	await env.learnac.prepare("DELETE FROM users").run();
});
afterEach(() => {
	vi.restoreAllMocks();
});

describe("GET /api/auth/login", () => {
	it("sends the browser to GitHub with state and an S256 challenge that match the cookie", async () => {
		const res = await get("/api/auth/login");
		expect(res.status).toBe(302);

		const to = new URL(res.headers.get("Location")!);
		expect(to.origin + to.pathname).toBe("https://github.com/login/oauth/authorize");
		expect(to.searchParams.get("client_id")).toBe("test-client-id");
		expect(to.searchParams.get("redirect_uri")).toBe(`${SITE}/api/auth/callback`);
		expect(to.searchParams.get("code_challenge_method")).toBe("S256");

		const cookie = res.headers.getSetCookie()[0];
		expect(cookie).toMatch(/; HttpOnly; Secure; SameSite=Lax; Path=\/api\/auth; Max-Age=600$/);
		const [, state, verifier] = cookie.match(/^oauth_tx=([\w-]{43})\.([\w-]{43});/)!;
		expect(to.searchParams.get("state")).toBe(state);

		const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
		const challenge = to.searchParams.get("code_challenge")!;
		expect(challenge).toMatch(/^[\w-]{43}$/);
		expect(atob(challenge.replaceAll("-", "+").replaceAll("_", "/"))).toBe(
			String.fromCharCode(...new Uint8Array(digest)),
		);
	});

	it("uses fresh values every time", async () => {
		const [a, b] = await Promise.all([get("/api/auth/login"), get("/api/auth/login")]);
		expect(a.headers.get("Set-Cookie")).not.toBe(b.headers.get("Set-Cookie"));
	});
});

describe("GET /api/auth/callback", () => {
	it("400 when the oauth_tx cookie is missing or malformed", async () => {
		const github = mockGitHub(goodToken);
		for (const cookie of ["", "oauth_tx=", "oauth_tx=nope", `oauth_tx=${STATE}`]) {
			expect((await callback(`code=abc&state=${STATE}`, cookie)).status).toBe(400);
		}
		expect(github).not.toHaveBeenCalled();
	});

	it("400 when state doesn't match the cookie", async () => {
		const github = mockGitHub(goodToken);
		expect((await callback(`code=abc&state=${"x".repeat(43)}`)).status).toBe(400);
		expect((await callback("code=abc")).status).toBe(400);
		expect(github).not.toHaveBeenCalled();
	});

	it("400 when GitHub sends no code", async () => {
		expect((await callback(`state=${STATE}`)).status).toBe(400);
	});

	it("handles ?error=access_denied without calling GitHub", async () => {
		const github = mockGitHub(goodToken);
		const res = await callback(`error=access_denied&state=${STATE}`);
		expect(res.status).toBe(302);
		expect(res.headers.get("Location")).toBe(`${SITE}/`);
		expect(res.headers.getSetCookie()).toEqual([expect.stringMatching(/^oauth_tx=;.*Max-Age=0$/)]);
		expect(github).not.toHaveBeenCalled();
	});

	it("sends GitHub the code, verifier and secret, then the token and a User-Agent", async () => {
		const github = mockGitHub(goodToken);
		await callback(`code=abc&state=${STATE}`);

		const [, tokenInit] = github.mock.calls[0];
		expect(tokenInit?.method).toBe("POST");
		expect(new Headers(tokenInit?.headers).get("Accept")).toBe("application/json");
		expect(Object.fromEntries(new URLSearchParams(String(tokenInit?.body)))).toEqual({
			client_id: "test-client-id",
			client_secret: "test-client-secret",
			code: "abc",
			redirect_uri: `${SITE}/api/auth/callback`,
			code_verifier: VERIFIER,
		});

		const userHeaders = new Headers(github.mock.calls[1][1]?.headers);
		expect(userHeaders.get("Authorization")).toBe("Bearer gho_test");
		expect(userHeaders.get("User-Agent")).toBeTruthy();
	});

	it.each([
		["a 200 token response with an error field", () => Response.json({ error: "bad_verification_code" }), undefined],
		["a token response that isn't 2xx", () => new Response("down", { status: 503 }), undefined],
		["a token response that isn't JSON", () => new Response("<html>"), undefined],
		["a refused /user call", goodToken, () => new Response(null, { status: 401 })],
		["a /user response with no id", goodToken, () => Response.json({ login: "octocat" })],
	])("treats %s as a failure", async (_name, token, user) => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		mockGitHub(token, user);
		const res = await callback(`code=abc&state=${STATE}`);
		expect(res.status).toBe(502);
		expect(res.headers.getSetCookie()).toEqual([expect.stringMatching(/^oauth_tx=;/)]);
		expect(await users()).toEqual([]);
		expect(JSON.stringify(log.mock.calls)).not.toContain("gho_test");
	});

	it("inserts a new user into D1", async () => {
		mockGitHub(goodToken);
		await callback(`code=abc&state=${STATE}`);
		expect(await users()).toEqual([{ github_id: 42, username: "octocat" }]);
	});

	it("updates the username when the same github_id comes back renamed", async () => {
		mockGitHub(goodToken);
		await callback(`code=abc&state=${STATE}`);
		vi.restoreAllMocks();
		mockGitHub(goodToken, () => Response.json({ id: 42, login: "renamed" }));
		await callback(`code=def&state=${STATE}`);
		expect(await users()).toEqual([{ github_id: 42, username: "renamed" }]);
	});

	it("clears the oauth_tx cookie on success and goes home", async () => {
		mockGitHub(goodToken);
		const res = await callback(`code=abc&state=${STATE}`);
		expect(res.status).toBe(302);
		expect(res.headers.get("Location")).toBe(`${SITE}/`);
		expect(res.headers.getSetCookie()).toContainEqual(
			"oauth_tx=; HttpOnly; Secure; SameSite=Lax; Path=/api/auth; Max-Age=0",
		);
	});
});
