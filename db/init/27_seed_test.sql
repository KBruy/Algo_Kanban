-- Algo Kanban: wygenerowane dane testowe (fikcyjne osoby)
-- Hasło wszystkich kont testowych: algo1234 (hash bcrypt)

INSERT INTO fields_of_study (name, short_name) VALUES
    ('Informatyczne Systemy Automatyki', 'ISA'),
    ('Informatyka Stosowana', 'IST'),
    ('Automatyka i Robotyka', 'AIR'),
    ('Inżynieria Systemów', 'INS');

INSERT INTO users (email, password_hash, role, must_change_password) VALUES
    ('anna.kowalska@example.com',    '$2b$12$Kmna0Brf93BP7/.xURw3guHD8wT3Pjz44IZerPMBiZtAx/EqHCgIS', 'admin',  false),  -- 1
    ('jan.nowak@example.com',        '$2b$12$Kmna0Brf93BP7/.xURw3guHD8wT3Pjz44IZerPMBiZtAx/EqHCgIS', 'admin',  false),  -- 2
    ('piotr.zielinski@example.com',  '$2b$12$Kmna0Brf93BP7/.xURw3guHD8wT3Pjz44IZerPMBiZtAx/EqHCgIS', 'member', false),  -- 3
    ('ewa.wisniewska@example.com',   '$2b$12$Kmna0Brf93BP7/.xURw3guHD8wT3Pjz44IZerPMBiZtAx/EqHCgIS', 'member', false),  -- 4
    ('marek.wojcik@example.com',     '$2b$12$Kmna0Brf93BP7/.xURw3guHD8wT3Pjz44IZerPMBiZtAx/EqHCgIS', 'member', false),  -- 5
    ('ola.kaminska@example.com',     '$2b$12$Kmna0Brf93BP7/.xURw3guHD8wT3Pjz44IZerPMBiZtAx/EqHCgIS', 'member', true),   -- 6
    ('tomasz.lewandowski@example.com','$2b$12$Kmna0Brf93BP7/.xURw3guHD8wT3Pjz44IZerPMBiZtAx/EqHCgIS','member', false),  -- 7
    ('dr.adam.mazur@example.com',    '$2b$12$Kmna0Brf93BP7/.xURw3guHD8wT3Pjz44IZerPMBiZtAx/EqHCgIS', 'member', false);  -- 8

INSERT INTO user_profiles (user_id, first_name, last_name, student_number, club_function,
                           field_of_study_id, study_year, department, github_url) VALUES
    (1, 'Anna',   'Kowalska',    '100001', 'president',      1, '3', NULL, 'https://github.com/akowalska'),
    (2, 'Jan',    'Nowak',       '100002', 'vice_president', 2, '3', NULL, NULL),
    (3, 'Piotr',  'Zieliński',   '100003', 'board_member',   1, '2', NULL, NULL),
    (4, 'Ewa',    'Wiśniewska',  '100004', 'member',         3, '1', NULL, NULL),
    (5, 'Marek',  'Wójcik',      '100005', 'member',         2, '4', NULL, NULL),
    (6, 'Ola',    'Kamińska',    '100006', 'member',         4, '1', NULL, NULL),
    (7, 'Tomasz', 'Lewandowski', '100007', 'member',         1, '5+', NULL, NULL),
    (8, 'Adam',   'Mazur',       NULL,     'supervisor',     NULL, NULL, 'Katedra Informatyki Technicznej', NULL);

CALL create_category('Projekty');     -- 1
CALL create_category('Organizacja');  -- 2
CALL create_category('Promocja');     -- 3

-- kolumny przed Done (Done przesuwa się na koniec)
UPDATE board_columns SET position = 3 WHERE is_done;
INSERT INTO board_columns (category_id, name, position)
SELECT c.id, v.name, v.position
FROM categories c CROSS JOIN (VALUES ('To do', 1), ('In progress', 2)) v(name, position);

INSERT INTO tags (category_id, name, color) VALUES
    (1, 'Frontend', 'blue'), (1, 'Backend', 'green'), (1, 'AI', 'purple'),
    (2, 'Dokumenty', 'gray'), (2, 'Frontend', 'blue'),
    (3, 'Grafika', 'pink'), (3, 'Social media', 'orange');

INSERT INTO user_tags (user_id, tag_id) VALUES
    (1, 1), (1, 2), (3, 2), (3, 3), (4, 1), (4, 5), (5, 2), (6, 6), (7, 3), (7, 7);

INSERT INTO panels (category_id, name, repo_url, pm_id, position) VALUES
    (1, 'Projekt A', 'https://github.com/kn-algo/projekt-a', 3, 1),  -- 1
    (1, 'Projekt B', NULL, 2, 2),                                     -- 2
    (2, 'Dokumenty', NULL, 1, 1),                                     -- 3
    (3, 'Grafiki',   NULL, 6, 1);                                     -- 4

CALL create_card(1, 3, 'Testy API', p_priority => 'P2');
CALL create_card(1, 3, 'Dokumentacja README', p_priority => 'NTH', p_assignee_ids => '{4}', p_tag_ids => '{1}');
CALL create_card(1, 3, 'Silnik obliczeniowy', p_priority => 'P0', p_assignee_ids => '{3,7}', p_tag_ids => '{2,3}');
CALL create_card(1, 3, 'Konfiguracja Dockera', p_priority => 'P0', p_assignee_ids => '{5}', p_tag_ids => '{2}');
CALL create_card(1, 1, 'Ekran logowania', p_priority => 'P1', p_assignee_ids => '{1,4}', p_tag_ids => '{1}');
CALL create_card(2, 2, 'Model klasyfikacji', p_priority => 'P1', p_assignee_ids => '{7}', p_tag_ids => '{3}');
CALL create_card(3, 1, 'Regulamin koła', p_priority => 'P1', p_assignee_ids => '{1,2}', p_tag_ids => '{4}');
CALL create_card(4, 6, 'Plakat rekrutacyjny', p_priority => 'P0', p_assignee_ids => '{6}', p_tag_ids => '{6}');

-- przesunięcia kart (id kolumn pobierane po nazwie)
DO $$
DECLARE
    v_prog int; v_done int;
BEGIN
    SELECT id INTO v_prog FROM board_columns WHERE category_id = 1 AND name = 'In progress';
    SELECT id INTO v_done FROM board_columns WHERE category_id = 1 AND is_done;
    CALL move_card(3, v_prog, 1, 3);
    CALL move_card(4, v_prog, 1, 5);
    CALL move_card(4, v_done, 1, 5);
    CALL move_card(5, v_prog, 1, 1);
    CALL move_card(5, v_done, 1, 1);
    CALL move_card(6, v_prog, 1, 7);
    CALL move_card(6, v_done, 1, 7);
    SELECT id INTO v_done FROM board_columns WHERE category_id = 2 AND is_done;
    CALL move_card(7, v_done, 1, 1);
    SELECT id INTO v_done FROM board_columns WHERE category_id = 3 AND is_done;
    CALL move_card(8, v_done, 1, 6);
END $$;

-- cofnięcie dat w logu, żeby część kart była w archiwum (tylko dla danych testowych)
ALTER TABLE card_events DISABLE TRIGGER card_events_no_update;
UPDATE card_events SET created_at = now() - interval '20 days' WHERE card_id IN (5, 7);
UPDATE card_events SET created_at = now() - interval '40 days' WHERE card_id = 6;
UPDATE card_events SET created_at = now() - interval '2 days'  WHERE card_id = 4;
ALTER TABLE card_events ENABLE TRIGGER card_events_no_update;

INSERT INTO comments (card_id, author_id, content) VALUES
    (3, 7, 'Pierwsza wersja silnika jest na branchu engine.'),
    (3, 3, 'Super, robię review.');
