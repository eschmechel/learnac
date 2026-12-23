-- Migration number: 0002 	 OAuth part 3: sessions
CREATE TABLE sessions (
  -- SHA-256 of the cookie value, in hex. The raw token is never stored.
  "id_hash" TEXT PRIMARY KEY NOT NULL,
  "user_github_id" INTEGER REFERENCES users(github_id)
      ON DELETE CASCADE NOT NULL,
  "created_at" TIMESTAMP DEFAULT (datetime('now')) NOT NULL,
  "expires_at" TIMESTAMP NOT NULL
);

-- Finds all of one user's sessions without scanning the table.
CREATE INDEX sessions_user_github_id ON sessions (user_github_id);
