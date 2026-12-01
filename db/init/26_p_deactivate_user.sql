-- Dezaktywacja konta
-- warunki: ostatni admin zostaje, panele przechodzą na nowego PM-a,
-- osoba schodzi z kart spoza Done (z wpisem w logu)

CREATE PROCEDURE deactivate_user(p_user_id int, p_actor_id int, p_new_pm_id int DEFAULT NULL)
LANGUAGE plpgsql AS $$
DECLARE
    v_role system_role;
BEGIN
    -- blokada aktywnych adminów, żeby dwie równoległe dezaktywacje nie usunęły ostatniego
    PERFORM 1 FROM users WHERE role = 'admin' AND is_active FOR UPDATE;

    SELECT role INTO v_role FROM users WHERE id = p_user_id AND is_active FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Konto % nie istnieje albo jest już nieaktywne', p_user_id;
    END IF;

    IF v_role = 'admin' AND NOT EXISTS (SELECT 1 FROM users
                                        WHERE role = 'admin' AND is_active AND id <> p_user_id) THEN
        RAISE EXCEPTION 'Nie można dezaktywować ostatniego aktywnego admina';
    END IF;

    IF EXISTS (SELECT 1 FROM panels WHERE pm_id = p_user_id AND is_active) THEN
        IF p_new_pm_id IS NULL OR p_new_pm_id = p_user_id
           OR NOT EXISTS (SELECT 1 FROM users WHERE id = p_new_pm_id AND is_active) THEN
            RAISE EXCEPTION 'Osoba jest PM-em otwartych paneli, trzeba wskazać nowego aktywnego PM-a';
        END IF;
        UPDATE panels SET pm_id = p_new_pm_id WHERE pm_id = p_user_id AND is_active;
    END IF;

    INSERT INTO card_events (card_id, type, actor_id, target_user_id)
    SELECT ca.card_id, 'assignee_removed', p_actor_id, p_user_id
    FROM card_assignees ca
    JOIN cards c          ON c.id = ca.card_id
    JOIN board_columns bc ON bc.id = c.column_id
    WHERE ca.user_id = p_user_id AND NOT bc.is_done;

    DELETE FROM card_assignees ca
    USING cards c, board_columns bc
    WHERE ca.card_id = c.id AND bc.id = c.column_id
      AND ca.user_id = p_user_id AND NOT bc.is_done;

    UPDATE password_reset_tokens SET used_at = now()
    WHERE user_id = p_user_id AND used_at IS NULL;

    UPDATE users SET is_active = false WHERE id = p_user_id;
END;
$$;
