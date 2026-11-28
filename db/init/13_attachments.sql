-- Zdjęcia w kartach: plik lezy na dysku serwera a w bazie tylko sciezka i metadane

CREATE TABLE attachments (
    id serial PRIMARY KEY,
    card_id int NOT NULL REFERENCES cards (id) ON DELETE CASCADE,
    file_path varchar(255) NOT NULL UNIQUE,
    original_name varchar(255) NOT NULL,
    size_bytes int NOT NULL CHECK ( size_bytes > 0 ),
    uploaded_by_id int NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now()
);