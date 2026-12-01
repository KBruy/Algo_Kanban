--Przypisanie osoby do zadania
-- warunki: tylko aktywne konto i karta poza done

CREATE PROCEDURE assign_user(p_card_id int, p_user_id int, p_actor_id int)
LANGUAGE plpgsql AS $$
BEGIN
    PERFORM 1
    FROM cards c JOIN board_columns bc ON bc.id = c.column_id
        WHERE c.id = p_card_id AND NOT bc.is_done
        FOR UPDATE OF c;
        IF NOT FOUND THEN
           RAISE EXCEPTION 'Karta % nie istnieje albo jest w Done', p_card_id;
           END IF;

    IF NOT EXISTS (SELECT 1 FROM users WHERE id = p_user_id AND is_active) THEN
        RAISE EXCEPTION 'Przypisać można tylko aktywne konto';
    END IF;

    INSERT INTO card_assignees (card_id, user_id) VALUES (p_card_id, p_user_id);

    INSERT INTO card_events (card_id, type, actor_id, target_user_id)
        VALUES (p_card_id, 'assignee_added',p_actor_id, p_user_id);
END;
$$;