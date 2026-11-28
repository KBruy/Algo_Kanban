-- Uzytkownicy

CREATE TABLE users (
    id serial PRIMARY KEY,
    email varchar(254) NOT NULL CHECK (email LIKE '%_@_%'),
    password_hash varchar(255) NOT NULL,
    role system_role NOT NULL DEFAULT 'member',
    is_active boolean NOT NULL DEFAULT true,
    must_change_password boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX users_email_lower_uq ON users (lower(email));
CREATE TRIGGER users_set_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();