-- jednorazowe kody do resetu hasła, w bazie tylko hash kodu

CREATE TABLE password_reset_tokens (
    id serial PRIMARY KEY,
    user_id int NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    token_hash char(64) NOT NULL UNIQUE,
    expires_at timestamptz NOT NULL,
    used_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK ( expires_at > created_at )
);