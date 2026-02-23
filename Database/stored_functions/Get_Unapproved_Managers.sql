-- exemple d'appel de la fonction : SELECT * FROM Get_Unapproved_Managers();
-- NON UTILISÉE POUR L'INSTANT 

CREATE OR REPLACE FUNCTION Get_Unapproved_Managers()
RETURNS TABLE (
    id integer,
    first_name varchar,
    last_name varchar,
    email varchar,
    phone_number varchar,
    role varchar,
    team_id integer,
    expected_clock_in time,
    expected_clock_out time
)
AS $$
    SELECT 
        id,
        first_name,
        last_name,
        email,
        phone_number,
        role, 
        team_id,
        expected_clock_in,
        expected_clock_out
    FROM users
    WHERE role = 'manager' 
    AND is_approved = false;
$$ LANGUAGE sql;