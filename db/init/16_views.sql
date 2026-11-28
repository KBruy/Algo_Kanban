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


-- Lista członków: konto, profil, kierunek, sekcje i liczba ukończonych zadań od początku
CREATE VIEW v_member_list AS
SELECT u.id AS user_id,
       u.email,
       u.role,
       u.is_active,
       up.first_name,
       up.last_name,
       up.student_number,
       up.club_function,
       up.study_year,
       up.department,
       f.id AS field_of_study_id,
       f.short_name AS field_short_name,
       f.name AS field_name,
       up.github_url,
       up.avatar_path,
       coalesce(sec.sections, '{}') AS sections,
       coalesce(done.completed_count, 0) AS completed_count
FROM users u
         JOIN user_profiles up        ON up.user_id = u.id
         LEFT JOIN fields_of_study f  ON f.id = up.field_of_study_id
         LEFT JOIN (
    SELECT ut.user_id, array_agg(DISTINCT t.name ORDER BY t.name) AS sections
    FROM user_tags ut
             JOIN tags t ON t.id = ut.tag_id
    GROUP BY ut.user_id
) sec ON sec.user_id = u.id
         LEFT JOIN (
    SELECT user_id, count(*) AS completed_count
    FROM v_closed_card_assignees
    GROUP BY user_id
) done ON done.user_id = u.id;

