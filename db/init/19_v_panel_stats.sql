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


