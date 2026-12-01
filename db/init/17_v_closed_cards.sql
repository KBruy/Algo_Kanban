-- karty obecnie w done z datą ostatniego wejścia do Done (=data zamknięcia)

CREATE VIEW v_closed_cards AS
    SELECT cs.card_id, c.title, c.panel_id, p.name
    AS panel_name, c.category_id, cat.name
    AS category_name, cs.status_since
    AS closed_at, cs.is_archived
FROM v_card_status cs
JOIN cards c ON c.id = cs.card_id
JOIN panels p ON p.id = c.panel_id
JOIN categories cat ON cat.id = c.category_id
WHERE cs.is_done;

