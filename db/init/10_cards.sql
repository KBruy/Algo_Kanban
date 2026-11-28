-- Karty (zadania) na tablicy

CREATE TABLE cards (
    id serial PRIMARY KEY,
    category_id int NOT NULL,
    panel_id int NOT NULL,
    column_id int NOT NULL,
    position int NOT NULL CHECK ( position > 0 ),
    title varchar(150) NOT NULL CHECK ( btrim(title) <> '' ),
    description text CHECK ( char_length(description) <= 7000 ),
    author_id int NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    priority priority NOT NULL DEFAULT 'P2',
    effort effort,
    deadline date,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (id, category_id),
    FOREIGN KEY (panel_id, category_id) REFERENCES panels (id, category_id) ON DELETE RESTRICT,
    FOREIGN KEY (column_id, category_id) REFERENCES board_columns (id, category_id) ON DELETE RESTRICT
);

CREATE INDEX cards_board_idx ON cards (panel_id, column_id, position);
CREATE TRIGGER cards_set_updated_at BEFORE UPDATE ON cards
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();