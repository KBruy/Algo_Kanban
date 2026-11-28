-- schemat bazy danych
-- typy wyliczeniowe

CREATE TYPE system_role AS ENUM ('admin','member');
CREATE TYPE club_function AS ENUM ('president', 'vice_president', 'board_member','member','supervisor');
CREATE TYPE study_year AS ENUM ('1','2','3','4','5','5+');
CREATE TYPE priority AS ENUM ('P0','P1','P2','NTH');
CREATE TYPE effort AS ENUM ('S','M','L','XL');
CREATE TYPE tag_color AS ENUM ('red','orange','yellow','green','teal','blue','purple','pink','brown','gray','black','white');
CREATE TYPE event_type AS ENUM ('created','title_changed','description_changed','priority_changed','deadline_changed',
                                'effort_changed','assignee_added','assignee_removed',
                                'column_changed','panel_changed','restored_from_archive','tag_added','tag_removed');


CREATE FUNCTION set_updated_at() RETURNS trigger AS $$
    BEGIN
        NEW.updated_at := now();
        RETURN NEW;
    END;
$$ LANGUAGE plpgsql;