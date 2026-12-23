import { env, SELF, fetchMock } from "cloudflare:test";
import { describe, it } from "vitest";

// TODO(pt2): mock github.com and api.github.com with fetchMock so tests never hit the network.
// TODO(pt2): apply migrations to the test D1 before these run.
describe("GET /api/auth/callback", () => {
	it.todo("400 when the oauth_tx cookie is missing");
	it.todo("400 when state doesn't match the cookie");
	it.todo("handles ?error=access_denied without calling GitHub");
	it.todo("treats a 200 token response with an error field as a failure");
	it.todo("inserts a new user into D1");
	it.todo("updates the username when the same github_id comes back renamed");
	it.todo("clears the oauth_tx cookie on success");
});
