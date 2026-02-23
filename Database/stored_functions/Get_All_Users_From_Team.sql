-- exemple d'appel de la fonction : SELECT * FROM Get_All_Users_From_Team(1);

CREATE OR REPLACE FUNCTION Get_All_Users_From_Team(_team_id integer)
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
    WHERE team_id = _team_id;
$$ LANGUAGE sql;