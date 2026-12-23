/**
 * GitHub OAuth for learnac (Unit 0).
 *
 * Learning mode: signatures, types and TODOs only. You write the bodies.
 *
 * Flow (GitHub "web application flow", with PKCE):
 *   pt 1  GET /api/auth/login     -> make state + PKCE verifier, stash them in a short-lived cookie, 302 to GitHub
 *   pt 2  GET /api/auth/callback  -> check state, swap code for a token, read /user, upsert into D1
 *   pt 3  sessions table, session cookie, GET /api/me, POST /api/auth/logout, login button on the site
 *
 * Secrets (wrangler secret put ..., and api/.dev.vars locally):
 *   GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET
 * Vars:
 *   OAUTH_REDIRECT_URI  e.g. http://localhost:4321/api/auth/callback in dev
 */

export interface AuthEnv {
	learnac: D1Database;
	GITHUB_CLIENT_ID: string;
	GITHUB_CLIENT_SECRET: string;
	OAUTH_REDIRECT_URI: string;
}

/** What pt 1 stores in the `oauth_tx` cookie and pt 2 reads back. */
export interface OAuthTx {
	state: string;
	codeVerifier: string;
}

/** The two fields of GET https://api.github.com/user that the `users` table keeps. */
export interface GitHubUser {
	id: number;
	login: string;
}

// ---------------------------------------------------------------- pt 1 (recap)

/**
 * GET /api/auth/login
 * TODO(pt1): random state (crypto.getRandomValues), random code_verifier,
 *   code_challenge = base64url(SHA-256(verifier)) via crypto.subtle.digest.
 * TODO(pt1): Set-Cookie oauth_tx (HttpOnly; Secure; SameSite=Lax; Path=/api/auth; Max-Age=600).
 * TODO(pt1): 302 to https://github.com/login/oauth/authorize with
 *   client_id, redirect_uri, state, code_challenge, code_challenge_method=S256. No scope needed for /user.
 */
export async function handleLogin(req: Request, env: AuthEnv): Promise<Response> {
	throw new Error("TODO(pt1)");
}

// ---------------------------------------------------------------- pt 2 (Wed 8 AM)

/**
 * Read and parse the oauth_tx cookie set by handleLogin.
 * TODO(pt2): parse the Cookie header yourself (no deps). Return null if it's missing or malformed.
 */
export function readOAuthTx(req: Request): OAuthTx | null {
	throw new Error("TODO(pt2)");
}

/**
 * POST https://github.com/login/oauth/access_token
 * TODO(pt2): send client_id, client_secret, code, redirect_uri, code_verifier.
 * TODO(pt2): set `Accept: application/json`, or GitHub answers form-encoded.
 * TODO(pt2): GitHub can answer 200 with an `error` field. Treat that as a failure.
 * Returns the access token. Never log it.
 */
export async function exchangeCode(code: string, codeVerifier: string, env: AuthEnv): Promise<string> {
	throw new Error("TODO(pt2)");
}

/**
 * GET https://api.github.com/user
 * TODO(pt2): headers `Authorization: Bearer <token>`, `Accept: application/vnd.github+json`,
 *   and a `User-Agent` (GitHub rejects API calls without one, and Workers' fetch doesn't add it).
 */
export async function fetchGitHubUser(token: string): Promise<GitHubUser> {
	throw new Error("TODO(pt2)");
}

/**
 * Insert the user, or update the username if they renamed on GitHub.
 * TODO(pt2): one statement, INSERT ... ON CONFLICT(github_id) DO UPDATE SET username = excluded.username.
 *   Use prepare().bind(), never string concatenation.
 */
export async function upsertUser(db: D1Database, user: GitHubUser): Promise<void> {
	throw new Error("TODO(pt2)");
}

/**
 * GET /api/auth/callback?code=...&state=...
 * TODO(pt2): 1. readOAuthTx; 400 if missing.
 * TODO(pt2): 2. compare `state` to tx.state; 400 on mismatch (that's the CSRF check).
 * TODO(pt2): 3. exchangeCode -> fetchGitHubUser -> upsertUser.
 * TODO(pt2): 4. clear oauth_tx (Max-Age=0).
 * TODO(pt3): create a session and set the session cookie here. For now, 302 to the site with no session.
 * Also handle `?error=access_denied` (the user clicked Cancel on GitHub).
 */
export async function handleCallback(req: Request, env: AuthEnv): Promise<Response> {
	throw new Error("TODO(pt2)");
}
