import { SELF } from "cloudflare:test";
import { describe, it } from "vitest";

// TODO(pt3): apply 0001 and 0002 to the test D1 first.
describe("sessions", () => {
	it.todo("callback sets lac_session with HttpOnly, Secure, SameSite=Lax");
	it.todo("D1 stores a hash, not the cookie value");
	it.todo("GET /api/me returns the user for a valid cookie");
	it.todo("GET /api/me is 401 with no cookie, a wrong cookie, or an expired session");
	it.todo("POST /api/auth/logout deletes the row and clears the cookie");
	it.todo("GET /api/auth/logout is refused");
});
