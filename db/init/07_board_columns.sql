--Kolumny tablicy (statusy kart), Wspólne dla wszystkich paneli kategorii.

CREATE TABLE board_columns (
    id serial PRIMARY KEY,
    category_id int NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
    name varchar(50) NOT NULL CHECK ( btrim(name) <> '' ),
    position int NOT NULL CHECK ( position > 0 ),
    is_done boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (category_id, name),
    UNIQUE (id, category_id)
);

-- dokladnie jedna kolumna Done w kategorii
CREATE UNIQUE INDEX board_columns_one_done_uq ON board_columns (category_id) WHERE is_done;
CREATE TRIGGER board_columns_set_updated_at BEFORE UPDATE ON board_columns
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();