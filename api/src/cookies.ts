/** Small helpers shared by auth.ts and session.ts. */

/** Value of one cookie from the request's Cookie header, or null. */
export function getCookie(req: Request, name: string): string | null {
	for (const pair of (req.headers.get("Cookie") ?? "").split(";")) {
		const eq = pair.indexOf("=");
		if (eq !== -1 && pair.slice(0, eq).trim() === name) return pair.slice(eq + 1).trim();
	}
	return null;
}

/** Set-Cookie value. HttpOnly keeps it away from page scripts, Lax still sends it on the redirect back from GitHub. */
export function buildCookie(name: string, value: string, path: string, maxAge: number): string {
	return `${name}=${value}; HttpOnly; Secure; SameSite=Lax; Path=${path}; Max-Age=${maxAge}`;
}

/** Base64 with the URL-safe alphabet and no padding (RFC 4648, section 5). */
export function base64url(bytes: Uint8Array): string {
	return btoa(String.fromCharCode(...bytes))
		.replaceAll("+", "-")
		.replaceAll("/", "_")
		.replaceAll("=", "");
}

/** 32 random bytes (256 bits) as a 43-character base64url string. */
export function randomToken(): string {
	return base64url(crypto.getRandomValues(new Uint8Array(32)));
}
