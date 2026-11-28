-- widoki
-- jeden wiersz na kartę: obecna kolumna, od kiedy karta jest w niej, dni w statusie w archiwum

CREATE VIEW v_card_status AS
SELECT c.id AS card_id, c.category_id, c.panel_id, c.column_id, bc.is_done,
       coalesce(ev.status_since, c.created_at) AS status_since,
       current_date - coalesce(ev.status_since, c.created_at)::date AS days_in_status,
        bc.is_done
        AND greatest(coalesce(ev.status_since, c.created_at), ev.restored_at) < now() - interval '5 days'
        AS is_archived
FROM cards c JOIN board_columns bc ON bc.id = c.column_id LEFT JOIN (
            SELECT card_id, max(created_at) FILTER (WHERE type IN ('created', 'column_changed'))
            AS status_since, max(created_at) FILTER (WHERE type = 'restored_from_archive') AS
            restored_at
            FROM card_events GROUP BY card_id
        ) ev ON ev.card_id = c.id;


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

-- zamknięte karty połączone z przypisanymi osobami (jeden wiersz na parę karta-osoba)
CREATE VIEW v_closed_card_assignees AS
    SELECT cc.*, ca.user_id
    FROM v_closed_cards cc
    JOIN card_assignees ca ON ca.card_id = cc.card_id;


-- Liczba kart aktywnych w Done i wszystkich dla kazdego panelu
CREATE VIEW v_panel_stats AS
    SELECT p.id AS panel_id,
           p.name AS panel_name,
           p.category_id, cat.name AS category_name,
           p.is_active, count(c.id) FILTER (WHERE NOT bc.is_done) AS active_count,
            count(c.id) FILTER (WHERE bc.is_done) AS done_count,
            count(c.id) AS total_count
    FROM panels p
    JOIN categories cat ON cat.id = p.category_id
    LEFT JOIN cards c ON c.panel_id = p.id
    LEFT JOIN board_columns bc ON bc.id = c.column_id
    GROUP BY p.id, p.name, p.category_id, cat.name, p.is_active;

