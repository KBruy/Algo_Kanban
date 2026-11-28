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