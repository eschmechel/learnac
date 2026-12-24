/**
 * GitHub OAuth for learnac (Unit 0).
 *
 * Flow (GitHub "web application flow", with PKCE):
 *   1. GET /api/auth/login     -> make state + PKCE verifier, stash them in a short-lived cookie, 302 to GitHub
 *   2. GET /api/auth/callback  -> check state, swap code for a token, read /user, upsert into D1, start a session
 *
 * Secrets (wrangler secret put ..., and api/.dev.vars locally):
 *   GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET
 * Vars:
 *   OAUTH_REDIRECT_URI  e.g. http://localhost:4321/api/auth/callback in dev
 *
 * https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps
 */

import { base64url, buildCookie, getCookie, randomToken } from "./cookies";
import { createSession } from "./session";

export interface AuthEnv {
	learnac: D1Database;
	GITHUB_CLIENT_ID: string;
	GITHUB_CLIENT_SECRET: string;
	OAUTH_REDIRECT_URI: string;
}

/** What handleLogin stores in the `oauth_tx` cookie and handleCallback reads back. */
export interface OAuthTx {
	state: string;
	codeVerifier: string;
}

/** The two fields of GET https://api.github.com/user that the `users` table keeps. */
export interface GitHubUser {
	id: number;
	login: string;
}

const TX_COOKIE = "oauth_tx";
const TX_PATH = "/api/auth";
/** GitHub's code lasts 10 minutes, so the cookie doesn't need to outlive it. */
const TX_TTL_SECONDS = 600;
const CLEAR_TX = buildCookie(TX_COOKIE, "", TX_PATH, 0);

/** GET /api/auth/login */
export async function handleLogin(req: Request, env: AuthEnv): Promise<Response> {
	const tx: OAuthTx = { state: randomToken(), codeVerifier: randomToken() };
	// GitHub sees only this hash now. The verifier goes along with the code later, so a stolen code is useless alone.
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(tx.codeVerifier));

	const authorize = new URL("https://github.com/login/oauth/authorize");
	authorize.search = new URLSearchParams({
		client_id: env.GITHUB_CLIENT_ID,
		redirect_uri: env.OAUTH_REDIRECT_URI,
		state: tx.state,
		code_challenge: base64url(new Uint8Array(digest)),
		code_challenge_method: "S256",
		// No scope: the public profile is all /user needs to return id and login.
	}).toString();

	return redirect(authorize, [buildCookie(TX_COOKIE, `${tx.state}.${tx.codeVerifier}`, TX_PATH, TX_TTL_SECONDS)]);
}

/** Read the oauth_tx cookie set by handleLogin. Null if it's missing or malformed. */
export function readOAuthTx(req: Request): OAuthTx | null {
	// "." never appears in base64url, so it's a safe separator.
	const match = getCookie(req, TX_COOKIE)?.match(/^([\w-]{43})\.([\w-]{43})$/);
	return match ? { state: match[1], codeVerifier: match[2] } : null;
}

/** Swap the one-time code for an access token. Never log the token. */
export async function exchangeCode(code: string, codeVerifier: string, env: AuthEnv): Promise<string> {
	const res = await fetch("https://github.com/login/oauth/access_token", {
		method: "POST",
		// Without this header GitHub answers form-encoded.
		headers: { Accept: "application/json" },
		body: new URLSearchParams({
			client_id: env.GITHUB_CLIENT_ID,
			client_secret: env.GITHUB_CLIENT_SECRET,
			code,
			redirect_uri: env.OAUTH_REDIRECT_URI,
			code_verifier: codeVerifier,
		}),
	});
	if (!res.ok) throw new Error(`GitHub token request failed: ${res.status}`);
	// A bad code can come back as a 200 with an `error` field, so the status isn't enough.
	const body = await res.json<{ access_token?: string; error?: string }>();
	if (body.error || !body.access_token) throw new Error(`GitHub token request failed: ${body.error ?? "no token"}`);
	return body.access_token;
}

/** GET https://api.github.com/user */
export async function fetchGitHubUser(token: string): Promise<GitHubUser> {
	const res = await fetch("https://api.github.com/user", {
		headers: {
			Authorization: `Bearer ${token}`,
			Accept: "application/vnd.github+json",
			// GitHub rejects API calls without one, and Workers' fetch doesn't add it.
			"User-Agent": "learnac.dev",
		},
	});
	if (!res.ok) throw new Error(`GitHub user request failed: ${res.status}`);
	const { id, login } = await res.json<Partial<GitHubUser>>();
	if (typeof id !== "number" || typeof login !== "string") throw new Error("GitHub user response had no id or login");
	return { id, login };
}

/** Insert the user, or update the username if they renamed on GitHub. The numeric id never changes. */
export async function upsertUser(db: D1Database, user: GitHubUser): Promise<void> {
	await db
		.prepare(
			`INSERT INTO users (github_id, username) VALUES (?, ?)
			 ON CONFLICT(github_id) DO UPDATE SET username = excluded.username`,
		)
		.bind(user.id, user.login)
		.run();
}

/** GET /api/auth/callback?code=...&state=... */
export async function handleCallback(req: Request, env: AuthEnv): Promise<Response> {
	const params = new URL(req.url).searchParams;
	// Built from the redirect URI because in `wrangler dev` req.url says learnac.dev, not localhost.
	const home = new URL("/", env.OAUTH_REDIRECT_URI);

	// The user pressed Cancel on GitHub.
	if (params.get("error") === "access_denied") return redirect(home, [CLEAR_TX]);

	// The CSRF check: only the browser that started this login holds the matching cookie.
	const tx = readOAuthTx(req);
	const code = params.get("code");
	if (!tx || !code || params.get("state") !== tx.state) {
		return failure(400, "This sign-in link is invalid or has expired. Please sign in again.");
	}

	let user: GitHubUser;
	try {
		user = await fetchGitHubUser(await exchangeCode(code, tx.codeVerifier, env));
	} catch (err) {
		console.error("GitHub sign-in failed:", err instanceof Error ? err.message : err);
		return failure(502, "GitHub sign-in failed. Please try again.");
	}

	await upsertUser(env.learnac, user);
	return redirect(home, [CLEAR_TX, await createSession(env.learnac, user.id)]);
}

function redirect(to: URL, cookies: string[]): Response {
	const headers = new Headers({ Location: to.href, "Cache-Control": "no-store" });
	// append, not set: each cookie needs its own Set-Cookie header.
	for (const cookie of cookies) headers.append("Set-Cookie", cookie);
	return new Response(null, { status: 302, headers });
}

function failure(status: number, message: string): Response {
	return new Response(message, { status, headers: { "Set-Cookie": CLEAR_TX, "Cache-Control": "no-store" } });
}
