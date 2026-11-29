-- procedury PL/pgSQL
-- kazda procetura dziala w transackji wywolującego. Błąd rasie exception wycofuje wszystkie zmianyu

-- utworzenie kategorii razem z jej kolumną Done
CREATE PROCEDURE create_category(p_name varchar, INOUT p_category_id int DEFAULT NULL)
LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO categories (name, position)
    VALUES (p_name, (SELECT coalesce(max(position), 0) + 1 FROM categories))
        RETURNING id INTO p_category_id;

    INSERT INTO board_columns (category_id, name, position, is_done)
    VALUES (p_category_id, 'Done', 1, true);
END;
$$;

-- dodanie zadania: karta na końcu pierwszej kolumny panelu, przypisanie osoby, tagi  i wpisy w logu

CREATE PROCEDURE create_card(
    p_panel_id int,
    p_author_id int,
    p_title varchar,
    p_description text DEFAULT NULL,
    p_priority priority DEFAULT 'P2',
    p_effort effort DEFAULT NULL,
    p_deadline date DEFAULT NULL,
    p_assignee_ids int[] DEFAULT '{}',
    p_tag_ids int[] DEFAULT '{}',
    INOUT p_card_id int DEFAULT NULL
)

LANGUAGE plpgsql AS $$
DECLARE
    v_category_id int;
    v_column_id int;
    v_column_name varchar(50);
BEGIN
    SELECT category_id INTO v_category_id
    FROM panels WHERE id = p_panel_id AND is_active
    FOR UPDATE;
    IF NOT FOUND THEN
       RAISE EXCEPTION 'Panel % nie istnieje albo jest zamknięty', p_panel_id;
       END IF;

       IF p_deadline < current_date THEN
          RAISE EXCEPTION 'Deadline nie moze być w przeszłości';
        END IF;

    IF (SELECT count(*) FROM users WHERE id = ANY (p_assignee_ids) AND is_active) <> cardinality(p_assignee_ids) THEN RAISE EXCEPTION 'Przypisać mozna tylko aktywne konta';
    END IF;

    -- pierwsza kolumna kategorii (Done jest zawsze ostatnia)
SELECT id, name INTO v_column_id, v_column_name
FROM board_columns
WHERE category_id = v_category_id AND NOT is_done
ORDER BY position
    LIMIT 1;
IF NOT FOUND THEN
        RAISE EXCEPTION 'Kategoria nie ma kolumny, do której można dodać zadanie';
END IF;

INSERT INTO cards (category_id, panel_id, column_id, position, title, description,
                   author_id, priority, effort, deadline)
VALUES (v_category_id, p_panel_id, v_column_id,
        (SELECT count(*) + 1 FROM cards WHERE panel_id = p_panel_id AND column_id = v_column_id),
        p_title, p_description, p_author_id, p_priority, p_effort, p_deadline)
    RETURNING id INTO p_card_id;

INSERT INTO card_events (card_id, type, actor_id, to_column_id, new_value)
VALUES (p_card_id, 'created', p_author_id, v_column_id, v_column_name);

INSERT INTO card_assignees (card_id, user_id)
SELECT p_card_id, unnest(p_assignee_ids);

INSERT INTO card_events (card_id, type, actor_id, target_user_id)
SELECT p_card_id, 'assignee_added', p_author_id, unnest(p_assignee_ids);

-- klucz złożony (tag_id, category_id) odrzuci tag z innej kategorii
INSERT INTO card_tags (card_id, tag_id, category_id)
SELECT p_card_id, unnest(p_tag_ids), v_category_id;

INSERT INTO card_events (card_id, type, actor_id, tag_id, new_value)
SELECT p_card_id, 'tag_added', p_author_id, t.id, t.name
FROM tags t WHERE t.id = ANY (p_tag_ids);
END;
$$;


-- Przesunięcie karty do kolumny (lub w obrębie kolumny) na wskazaną pozycję
CREATE PROCEDURE move_card(p_card_id int, p_to_column_id int, p_to_position int, p_actor_id int)
    LANGUAGE plpgsql AS $$
DECLARE
v_card      cards%ROWTYPE;
    v_from_name varchar(50);
    v_to_name   varchar(50);
    v_count     int;
    v_position  int;
BEGIN
SELECT * INTO v_card FROM cards WHERE id = p_card_id;
IF NOT FOUND THEN
        RAISE EXCEPTION 'Karta % nie istnieje', p_card_id;
END IF;

    -- blokada panelu: przesunięcia w jednym panelu wykonują się po kolei
    PERFORM 1 FROM panels WHERE id = v_card.panel_id AND is_active FOR UPDATE;
IF NOT FOUND THEN
        RAISE EXCEPTION 'Panel karty jest zamknięty';
END IF;
SELECT * INTO v_card FROM cards WHERE id = p_card_id FOR UPDATE;

IF (SELECT is_archived FROM v_card_status WHERE card_id = p_card_id) THEN
        RAISE EXCEPTION 'Karta jest w archiwum, najpierw trzeba ją przywrócić';
END IF;

SELECT name INTO v_to_name
FROM board_columns WHERE id = p_to_column_id AND category_id = v_card.category_id;
IF NOT FOUND THEN
        RAISE EXCEPTION 'Kolumna % nie należy do kategorii karty', p_to_column_id;
END IF;

    IF NOT EXISTS (SELECT 1
                   FROM card_assignees ca
                   JOIN users u ON u.id = ca.user_id
                   WHERE ca.card_id = p_card_id AND u.is_active) THEN
        RAISE EXCEPTION 'Kartę można przesunąć dopiero po przypisaniu osoby';
END IF;


    -- zamknięcie luki w starej kolumnie
UPDATE cards SET position = position - 1
WHERE panel_id = v_card.panel_id AND column_id = v_card.column_id
  AND position > v_card.position;

-- pozycja docelowa w granicach 1..n+1
SELECT count(*) INTO v_count
FROM cards
WHERE panel_id = v_card.panel_id AND column_id = p_to_column_id AND id <> p_card_id;
v_position := least(greatest(p_to_position, 1), v_count + 1);

    -- miejsce w nowej kolumnie
UPDATE cards SET position = position + 1
WHERE panel_id = v_card.panel_id AND column_id = p_to_column_id
  AND id <> p_card_id AND position >= v_position;

UPDATE cards SET column_id = p_to_column_id, position = v_position
WHERE id = p_card_id;

IF p_to_column_id <> v_card.column_id THEN
SELECT name INTO v_from_name FROM board_columns WHERE id = v_card.column_id;
INSERT INTO card_events (card_id, type, actor_id, from_column_id, to_column_id,
                         old_value, new_value)
VALUES (p_card_id, 'column_changed', p_actor_id, v_card.column_id, p_to_column_id,
        v_from_name, v_to_name);
END IF;
END;
$$;