import { handleCallback, handleLogin, type AuthEnv } from "./auth";
import { handleLogout, handleMe } from "./me";

// The API is learnac.dev/api/* (see routes in wrangler.jsonc): same origin as the site, so no CORS.
// Wrangler passes the full path through, so every pathname here starts with /api.
const routes: Record<string, { method: string; handler: (req: Request, env: AuthEnv) => Promise<Response> }> = {
	"/api/auth/login": { method: "GET", handler: handleLogin },
	"/api/auth/callback": { method: "GET", handler: handleCallback },
	"/api/auth/logout": { method: "POST", handler: handleLogout },
	"/api/me": { method: "GET", handler: handleMe },
};

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const { pathname } = new URL(request.url);
		if (Object.hasOwn(routes, pathname)) {
			const { method, handler } = routes[pathname];
			if (request.method !== method) return new Response(null, { status: 405, headers: { Allow: method } });
			return handler(request, env);
		}
		return new Response("Hello World!");
	},
} satisfies ExportedHandler<Env>;
