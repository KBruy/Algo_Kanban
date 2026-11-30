--Zamknięcie panelu (konkretnego projektu)
-- wszystkie karty muszą być w Done

CREATE PROCEDURE close_panel(p_panel_id int)
LANGUAGE plpgsql AS $$
BEGIN
    PERFORM 1 FROM panels WHERE id = p_panel_id AND is_active FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Panel % nie istnieje albo jest już zamknięty', p_panel_id;
       END IF;

       IF EXISTS (SELECT 1 FROM cards c JOIN board_columns bc ON bc.id = c.column_id
        WHERE c.panel_id = p_panel_id AND NOT bc.is_done) THEN
          RAISE EXCEPTION 'Panel ma zadania poza kolumną Done';
          END IF;

    UPDATE panels SET is_active = false WHERE id = p_panel_id;
END;
$$;