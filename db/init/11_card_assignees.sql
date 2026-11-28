-- Osoby przypisane do karty: relacja n:n cards <->

CREATE TABLE card_assignees (
    card_id int NOT NULL REFERENCES cards (id) ON DELETE CASCADE,
    user_id int NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    assigned_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (card_id, user_id)

);

CREATE INDEX card_assignees_user_idx ON card_assignees (user_id);