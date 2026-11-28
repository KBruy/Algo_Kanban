-- tagi karty: relacja n:n cards <-> tags, tag musi być z kategorii karty

CREATE TABLE card_tags (
    card_id int NOT NULL,
    tag_id int NOT NULL,
    category_id int NOT NULL,
    PRIMARY KEY (card_id, tag_id),
    FOREIGN KEY (card_id, category_id) REFERENCES cards (id, category_id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id, category_id) REFERENCES  tags (id, category_id) ON DELETE CASCADE
);