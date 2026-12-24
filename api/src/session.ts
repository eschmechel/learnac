/**
 * Sessions for learnac.
 *
 * Cookie: `lac_session`, HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=30 days.
 * D1 keeps only a hash of the cookie value, so a leaked table can't be replayed as logins.
 */

import { buildCookie, getCookie, randomToken } from "./cookies";

export const SESSION_COOKIE = "lac_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

export interface Session {
	userGithubId: number;
	username: string;
	expiresAt: string;
}

/** SHA-256 of the token as lowercase hex. No salt or slow hash needed: the token is 256 random bits, not a password. */
export async function hashToken(token: string): Promise<string> {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Insert a sessions row and return the Set-Cookie header value. Also drops this user's expired rows. */
export async function createSession(db: D1Database, userGithubId: number): Promise<string> {
	const token = randomToken();
	await db.batch([
		db
			.prepare("DELETE FROM sessions WHERE user_github_id = ? AND expires_at <= datetime('now')")
			.bind(userGithubId),
		db
			.prepare("INSERT INTO sessions (id_hash, user_github_id, expires_at) VALUES (?, ?, datetime('now', ?))")
			.bind(await hashToken(token), userGithubId, `+${SESSION_TTL_SECONDS} seconds`),
	]);
	return buildCookie(SESSION_COOKIE, token, "/", SESSION_TTL_SECONDS);
}

/** Look up the session from the request's cookie. Null when there's no valid session. */
export async function readSession(req: Request, db: D1Database): Promise<Session | null> {
	const token = getCookie(req, SESSION_COOKIE);
	if (!token) return null;
	return db
		.prepare(
			`SELECT users.github_id AS userGithubId, users.username, sessions.expires_at AS expiresAt
			 FROM sessions JOIN users ON users.github_id = sessions.user_github_id
			 WHERE sessions.id_hash = ? AND sessions.expires_at > datetime('now')`,
		)
		.bind(await hashToken(token))
		.first<Session>();
}

/** Delete this request's session row, if any, and return a Set-Cookie that clears the cookie. */
export async function destroySession(req: Request, db: D1Database): Promise<string> {
	const token = getCookie(req, SESSION_COOKIE);
	if (token) {
		await db.prepare("DELETE FROM sessions WHERE id_hash = ?").bind(await hashToken(token)).run();
	}
	return buildCookie(SESSION_COOKIE, "", "/", 0);
}
