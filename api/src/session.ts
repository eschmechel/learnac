/**
 * Sessions for learnac (OAuth part 3).
 * Learning mode: signatures and TODOs only.
 *
 * Cookie: `lac_session`, HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=30 days.
 * D1 keeps only a hash of the cookie value, so a leaked table can't be replayed as logins.
 */

export const SESSION_COOKIE = "lac_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

export interface Session {
	userGithubId: number;
	username: string;
	expiresAt: string;
}

/**
 * TODO(pt3): 32 random bytes -> base64url string. That string is the cookie value.
 */
export function newSessionToken(): string {
	throw new Error("TODO(pt3)");
}

/**
 * TODO(pt3): SHA-256 of the token via crypto.subtle.digest, as lowercase hex.
 */
export async function hashToken(token: string): Promise<string> {
	throw new Error("TODO(pt3)");
}

/**
 * Insert a sessions row and return the Set-Cookie header value.
 * TODO(pt3): newSessionToken -> hashToken -> INSERT (id_hash, user_github_id, expires_at).
 * TODO(pt3): build the cookie string with the attributes listed at the top of this file.
 */
export async function createSession(db: D1Database, userGithubId: number): Promise<string> {
	throw new Error("TODO(pt3)");
}

/**
 * Look up the session from the request's cookie.
 * TODO(pt3): read lac_session, hash it, SELECT ... JOIN users, and treat expired rows as missing.
 * Returns null when there's no valid session.
 */
export async function readSession(req: Request, db: D1Database): Promise<Session | null> {
	throw new Error("TODO(pt3)");
}

/**
 * Delete this request's session row and return a Set-Cookie that clears the cookie (Max-Age=0).
 * TODO(pt3): safe to call with no cookie; it should still clear.
 */
export async function destroySession(req: Request, db: D1Database): Promise<string> {
	throw new Error("TODO(pt3)");
}
