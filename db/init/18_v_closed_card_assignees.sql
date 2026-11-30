-- zamknięte karty połączone z przypisanymi osobami (jeden wiersz na parę karta-osoba)
CREATE VIEW v_closed_card_assignees AS
    SELECT cc.*, ca.user_id
    FROM v_closed_cards cc
    JOIN card_assignees ca ON ca.card_id = cc.card_id;


