-- exemple d'appel de la fonction : SELECT Add_Clock_Out(42);

CREATE OR REPLACE FUNCTION Add_Clock_Out(
    _user_id integer
)
RETURNS boolean
AS $$
DECLARE
    -- On récupère la date et l'heure actuelle selon le fuseau horaire de Paris
    -- Cela gère automatiquement les décalages UTC+1 (hiver) et UTC+2 (été)
    now_tz timestamp := NOW() AT TIME ZONE 'Europe/Paris';
    
    current_day date := now_tz::date;
    now_time time := now_tz::time;
    
    clock_in_time time;
BEGIN
    -- On cherche le pointage du jour pour cet utilisateur
    SELECT clock_in
    INTO clock_in_time
    FROM clocks
    WHERE user_id = _user_id
      AND date = current_day
      AND clock_out IS NULL
    LIMIT 1;

    IF NOT FOUND THEN
        RETURN false;
    END IF;

    UPDATE clocks
    SET
        clock_out = now_time,
        -- Le calcul de durée reste identique
        worked_hours = ROUND(EXTRACT(EPOCH FROM (now_time - clock_in_time)) / 3600.0, 2) 
    WHERE user_id = _user_id
      AND date = current_day
      AND clock_out IS NULL;

    RETURN true;
END;
$$ LANGUAGE plpgsql;