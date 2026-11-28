-- Profil uzytkownika (1:1 z users)

CREATE TABLE user_profiles (
    user_id int PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    first_name varchar(50) NOT NULL CHECK (btrim(first_name) <> ''),
    last_name varchar(80) NOT NULL CHECK (btrim(last_name) <> ''),
    student_number char(6) UNIQUE CHECK (student_number ~ '^[0-9]{6}$'),
    club_function club_function NOT NULL DEFAULT 'member',
    field_of_study_id int REFERENCES fields_of_study (id) ON DELETE RESTRICT,
    department varchar(150),
    study_year study_year,
    github_url varchar(255) CHECK ( github_url LIKE 'https://github.com/_%'),
    avatar_path varchar(255),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    -- opiekun ma tylko katedrę, student nie ma katedry
    CONSTRAINT user_profiles_supervisor_ck CHECK (
        (club_function = 'supervisor'
            AND student_number IS NULL AND field_of_study_id IS NULL AND study_year IS NULL)
        OR (club_function <> 'supervisor' AND department IS NULL)
        )
);

CREATE TRIGGER user_profiles_set_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();