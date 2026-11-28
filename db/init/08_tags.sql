-- tagi kategorii (np. frontend, backend) przypisywane do osoby

CREATE TABLE tags (
    id serial PRIMARY KEY,
    category_id int NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
    name varchar(30) NOT NULL CHECK ( btrim(name) <> '' ),
    color tag_color NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (category_id, name),
    UNIQUE (id, category_id)
);

CREATE TRIGGER tags_set_updated_at BEFORE UPDATE ON tags
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- sekcje członka: relacja n:n users <-> tags

CREATE TABLE user_tags (
    user_id int NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    tag_id int NOT NULL REFERENCES tags (id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, tag_id)
);

CREATE INDEX user_tags_tag_idx ON user_tags (tag_id);