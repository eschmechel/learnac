declare namespace Cloudflare {
	interface Env {
		/** Test-only binding, set in vitest.config.mts. */
		TEST_MIGRATIONS: import("cloudflare:test").D1Migration[];
	}
}
