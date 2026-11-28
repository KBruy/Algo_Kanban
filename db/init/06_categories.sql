-- Kategorie (np. Projekty, Organizacja, Promocja), tworzone przez admina. W nich odpowiednie panele

CREATE TABLE categories (
    id serial PRIMARY KEY,
    name varchar(50) NOT NULL UNIQUE CHECK ( btrim(name) <> '' ),
    position int NOT NULL CHECK ( position > 0 ),
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()

);

CREATE TRIGGER categories_set_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();