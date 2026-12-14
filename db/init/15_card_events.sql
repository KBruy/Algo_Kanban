-- log zmian karty (historia na osi czasu, statyski zamkniętych zadań)

CREATE TABLE card_events (
id             bigserial    PRIMARY KEY,
card_id        int          NOT NULL REFERENCES cards (id) ON DELETE CASCADE,
type           event_type   NOT NULL,
actor_id       int          NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
from_column_id int          REFERENCES board_columns (id) ON DELETE SET NULL,
to_column_id   int          REFERENCES board_columns (id) ON DELETE SET NULL,
target_user_id int          REFERENCES users (id) ON DELETE RESTRICT,
tag_id         int          REFERENCES tags (id) ON DELETE SET NULL,
old_value      varchar(150),
new_value      varchar(150),
created_at     timestamptz  NOT NULL DEFAULT now(),
-- wymagane pola dla każdego typu zdarzenia (nazwy kolumn i tagów są w old/new_value,
-- bo identyfikatory mogą zostać wyzerowane przez ON DELETE SET NULL)

CONSTRAINT card_events_fields_ck CHECK (
CASE type
WHEN 'created' THEN new_value IS NOT NULL
WHEN 'title_changed' THEN old_value IS NOT NULL AND new_value IS NOT NULL
WHEN 'priority_changed' THEN old_value IS NOT NULL AND new_value IS NOT NULL
WHEN 'column_changed' THEN old_value IS NOT NULL AND new_value IS NOT NULL
WHEN 'panel_changed' THEN old_value IS NOT NULL AND new_value IS NOT NULL
WHEN 'description_changed' THEN old_value IS NULL AND new_value IS NULL
WHEN 'assignee_added' THEN target_user_id IS NOT NULL
WHEN 'assignee_removed' THEN target_user_id IS NOT NULL
WHEN 'tag_added' THEN new_value IS NOT NULL
WHEN 'tag_removed' THEN old_value IS NOT NULL
ELSE true  -- deadline_changed, effort_changed, restored_from_archive
END
                                 )
);
CREATE INDEX card_events_card_time_idx ON card_events (card_id, created_at);

-- wpisów logu nie da się edytować
CREATE FUNCTION forbid_update() RETURNS trigger AS $$
BEGIN
    -- jedyny wyjątek: usunięcie tagu albo kolumny zeruje odwołanie (ON DELETE SET NULL);
    -- nazwa zostaje w old_value/new_value, więc treść historii się nie zmienia
    IF (to_jsonb(NEW) - 'tag_id' - 'from_column_id' - 'to_column_id')
           = (to_jsonb(OLD) - 'tag_id' - 'from_column_id' - 'to_column_id')
       AND (NEW.tag_id IS NULL OR NEW.tag_id = OLD.tag_id)
       AND (NEW.from_column_id IS NULL OR NEW.from_column_id = OLD.from_column_id)
       AND (NEW.to_column_id IS NULL OR NEW.to_column_id = OLD.to_column_id) THEN
        RETURN NEW;
    END IF;
    RAISE EXCEPTION 'Wpisów w % nie można edytować', TG_TABLE_NAME;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER card_events_no_update BEFORE UPDATE ON card_events
    FOR EACH ROW EXECUTE FUNCTION forbid_update();