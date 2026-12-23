import { destroySession, readSession } from "./session";

/**
 * GET /api/me
 * TODO(pt3): 200 with { github_id, username } when signed in, 401 with no body otherwise.
 */
export async function handleMe(req: Request, db: D1Database): Promise<Response> {
	throw new Error("TODO(pt3)");
}

/**
 * POST /api/auth/logout
 * TODO(pt3): POST only, so a stray <img src> can't log people out. destroySession, then 204.
 */
export async function handleLogout(req: Request, db: D1Database): Promise<Response> {
	throw new Error("TODO(pt3)");
}
