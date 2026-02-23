-- exemple d'appel de la fonction : SELECT Create_Clock_In(42);

CREATE OR REPLACE FUNCTION Create_Clock_In(
    _user_id integer
)
RETURNS boolean
AS $$
DECLARE
    now_tz timestamp := NOW() AT TIME ZONE 'Europe/Paris';
    current_day date := now_tz::date;
    current_time time := now_tz::time;  -- Ajustement pour l'heure d'été
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM users WHERE id = _user_id
    ) THEN
        RETURN false;  -- utilisateur inexistant
    END IF;

    IF EXISTS (
        SELECT 1 FROM clocks WHERE user_id = _user_id AND date = current_day
    ) THEN
        RETURN false;  -- clock-in déjà enregistré
    END IF;

    INSERT INTO clocks (
        user_id,
        date,
        clock_in,
        clock_out,
        worked_hours
    )
    VALUES (
        _user_id,
        current_day,
        current_time + INTERVAL '1 hour',
        NULL,
        NULL
    );

    RETURN true;
END;
$$ LANGUAGE plpgsql;