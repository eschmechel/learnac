import type { AuthEnv } from "./auth";
import { destroySession, readSession } from "./session";

const NO_STORE = { "Cache-Control": "no-store" };

/** GET /api/me: 200 with { github_id, username } when signed in, 401 with no body otherwise. */
export async function handleMe(req: Request, env: AuthEnv): Promise<Response> {
	const session = await readSession(req, env.learnac);
	if (!session) return new Response(null, { status: 401, headers: NO_STORE });
	return Response.json({ github_id: session.userGithubId, username: session.username }, { headers: NO_STORE });
}

/**
 * POST /api/auth/logout: 204 and a cleared cookie, signed in or not.
 * POST only, so a stray <img src> can't log people out. The Origin check stops a form on another site doing it.
 */
export async function handleLogout(req: Request, env: AuthEnv): Promise<Response> {
	if (req.headers.get("Origin") !== new URL(env.OAUTH_REDIRECT_URI).origin) {
		return new Response(null, { status: 403 });
	}
	const cookie = await destroySession(req, env.learnac);
	return new Response(null, { status: 204, headers: { ...NO_STORE, "Set-Cookie": cookie } });
}
