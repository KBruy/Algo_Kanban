-- Panele: konkretny element kategorii (jeden kontkretny projekt) z własnymi kartami

CREATE TABLE panels (
    id serial PRIMARY KEY,
    category_id int NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
    name varchar(80) NOT NULL CHECK ( btrim(name) <> '' ),
    repo_url varchar(255) CHECK ( repo_url LIKE 'https://github.com/_%'),
    pm_id int NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    position int NOT NULL CHECK ( position > 0 ),
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (category_id, name),
    UNIQUE (id, category_id)
);

CREATE TRIGGER panels_set_updated_at BEFORE UPDATE ON panels
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();