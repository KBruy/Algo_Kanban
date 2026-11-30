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

