import { handleCallback, handleLogin, type AuthEnv } from "./auth";
import { handleLogout, handleMe } from "./me";

// The API is learnac.dev/api/* (see routes in wrangler.jsonc): same origin as the site, so no CORS.
// Wrangler passes the full path through, so every pathname here starts with /api.

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);
		// TODO(pt1/pt2): wire the two routes. Only GET for both.
		// if (url.pathname === "/api/auth/login") return handleLogin(request, env as AuthEnv);
		// if (url.pathname === "/api/auth/callback") return handleCallback(request, env as AuthEnv);
		// TODO(pt3):
		// if (url.pathname === "/api/me") return handleMe(request, env.learnac);
		// if (url.pathname === "/api/auth/logout") return handleLogout(request, env.learnac);
		return new Response("Hello World!");
	},
} satisfies ExportedHandler<Env>;
