-- komentarze pod kartą

CREATE TABLE comments (
    id serial PRIMARY KEY,
    card_id int NOT NULL REFERENCES cards (id) ON DELETE CASCADE,
    author_id int NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    content varchar(1000) NOT NULL CHECK ( btrim(content) <> '' ),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER comments_set_updated_at BEFORE UPDATE ON comments
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();