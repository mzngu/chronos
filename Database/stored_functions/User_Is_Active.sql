-- exemple d'appel de la fonction : SELECT User_Is_Active(42);
-- NON UTILISÉE POUR L'INSTANT 
-- déplacé dans les fonctions get des users

CREATE OR REPLACE FUNCTION User_Is_Active(
    _user_id integer
)
RETURNS boolean
AS $$
DECLARE
    is_active boolean := false;
BEGIN
    SELECT true INTO is_active
    FROM clocks
    WHERE user_id = _user_id
      AND date = CURRENT_DATE
      AND clock_in IS NOT NULL
      AND clock_out IS NULL
    LIMIT 1;

    RETURN is_active;
END;
$$ LANGUAGE plpgsql;
