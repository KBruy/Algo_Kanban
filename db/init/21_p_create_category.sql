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

