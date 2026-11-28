-- kierunki studiów (słownik zarządzany przez admina)

CREATE TABLE fields_of_study (
    id serial PRIMARY KEY,
    name varchar(100) NOT NULL UNIQUE CHECK ( btrim(name) <> '' ),
    short_name varchar(10) NOT NULL UNIQUE CHECK ( btrim(short_name) <> '' ),
    created_at timestampptz NOT NULL DEFAULT now(),
    updated_at timestampptz NOT NULL DEFAULT now()
);

CREATE TRIGGER fields_of_study_set_updated_at BEFORE UPDATE ON fields_of_study FOR EACH ROW EXECUTE FUNCTION set_updated_at();