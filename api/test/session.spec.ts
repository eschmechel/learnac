import { env, exports } from "cloudflare:workers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const SITE = "https://learnac.dev";
const STATE = "s".repeat(43);

function call(path: string, init: RequestInit = {}) {
	return exports.default.fetch(new Request(SITE + path, { redirect: "manual", ...init }));
}

/** Runs a whole sign-in against a fake GitHub. Returns the raw Set-Cookie and the token inside it. */
async function signIn(id = 42, login = "octocat") {
	const github = vi
		.spyOn(globalThis, "fetch")
		.mockImplementation(async (input) =>
			Response.json(String(input).startsWith("https://github.com/") ? { access_token: "gho_test" } : { id, login }),
		);
	const res = await call(`/api/auth/callback?code=abc&state=${STATE}`, {
		headers: { Cookie: `oauth_tx=${STATE}.${"v".repeat(43)}` },
	});
	github.mockRestore();
	const setCookie = res.headers.getSetCookie().find((c) => c.startsWith("lac_session="))!;
	return { setCookie, token: setCookie.match(/^lac_session=([^;]+)/)![1] };
}

const me = (token?: string) => call("/api/me", { headers: token ? { Cookie: `theme=dark; lac_session=${token}` } : {} });
const logout = (token?: string, origin: string | null = SITE) =>
	call("/api/auth/logout", {
		method: "POST",
		headers: { ...(token && { Cookie: `lac_session=${token}` }), ...(origin && { Origin: origin }) },
	});
const sessions = async () => (await env.learnac.prepare("SELECT * FROM sessions").all()).results;

beforeEach(async () => {
	await env.learnac.prepare("DELETE FROM users").run();
});
afterEach(() => {
	vi.restoreAllMocks();
});

describe("sessions", () => {
	it("callback sets lac_session with HttpOnly, Secure, SameSite=Lax", async () => {
		const { setCookie } = await signIn();
		expect(setCookie).toMatch(
			/^lac_session=[\w-]{43}; HttpOnly; Secure; SameSite=Lax; Path=\/; Max-Age=2592000$/,
		);
	});

	it("D1 stores a hash, not the cookie value", async () => {
		const { token } = await signIn();
		const rows = await sessions();
		expect(rows).toHaveLength(1);
		expect(rows[0].id_hash).toMatch(/^[0-9a-f]{64}$/);
		expect(JSON.stringify(rows)).not.toContain(token);
	});

	it("GET /api/me returns the user for a valid cookie", async () => {
		const { token } = await signIn();
		const res = await me(token);
		expect(res.status).toBe(200);
		expect(res.headers.get("Cache-Control")).toBe("no-store");
		expect(await res.json()).toEqual({ github_id: 42, username: "octocat" });
	});

	it("GET /api/me is 401 with no cookie, a wrong cookie, or an expired session", async () => {
		const { token } = await signIn();
		expect((await me()).status).toBe(401);
		expect((await me("x".repeat(43))).status).toBe(401);
		// The stored hash must not work as a cookie, or a leaked table would be enough to log in.
		expect((await me(String((await sessions())[0].id_hash))).status).toBe(401);

		await env.learnac.prepare("UPDATE sessions SET expires_at = datetime('now', '-1 second')").run();
		const res = await me(token);
		expect(res.status).toBe(401);
		expect(await res.text()).toBe("");
	});

	it("signing in again drops the user's expired sessions and keeps live ones", async () => {
		await signIn();
		await env.learnac.prepare("UPDATE sessions SET expires_at = datetime('now', '-1 second')").run();
		const { token } = await signIn();
		await signIn();
		expect(await sessions()).toHaveLength(2);
		expect((await me(token)).status).toBe(200);
	});

	it("POST /api/auth/logout deletes the row and clears the cookie", async () => {
		const { token } = await signIn();
		const other = await signIn(7, "hubot");
		const res = await logout(token);
		expect(res.status).toBe(204);
		expect(res.headers.get("Set-Cookie")).toBe("lac_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0");
		expect((await me(token)).status).toBe(401);
		expect((await me(other.token)).status).toBe(200);
	});

	it("POST /api/auth/logout still clears the cookie when signed out", async () => {
		const res = await logout();
		expect(res.status).toBe(204);
		expect(res.headers.get("Set-Cookie")).toMatch(/^lac_session=;.*Max-Age=0$/);
	});

	it("refuses logout by GET or from another site", async () => {
		const { token } = await signIn();
		const res = await call("/api/auth/logout", { headers: { Cookie: `lac_session=${token}` } });
		expect(res.status).toBe(405);
		expect(res.headers.get("Allow")).toBe("POST");
		expect((await logout(token, "https://evil.example")).status).toBe(403);
		expect((await logout(token, null)).status).toBe(403);
		expect((await me(token)).status).toBe(200);
	});

	it("deleting a user deletes their sessions", async () => {
		await signIn();
		await env.learnac.prepare("DELETE FROM users WHERE github_id = 42").run();
		expect(await sessions()).toEqual([]);
	});
});
