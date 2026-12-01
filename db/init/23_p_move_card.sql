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