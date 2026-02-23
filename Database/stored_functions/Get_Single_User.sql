-- exemple d'appel de la fonction : SELECT * FROM Get_Single_User(1);

CREATE OR REPLACE FUNCTION Get_Single_User(_id integer)
RETURNS TABLE (
    id integer,
    first_name varchar,
    last_name varchar,
    email varchar,
    phone_number varchar,
    password_hash varchar,
    role varchar,
    team_id integer,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    expected_clock_in time,
    expected_clock_out time,
    is_approved boolean,
    team_name varchar,
    is_active boolean
)
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        u.*,
        t.name AS team_name,
        (SELECT COUNT(*) FROM clocks c WHERE c.user_id = u.id AND c.date = CURRENT_DATE AND c.clock_in IS NOT NULL AND c.clock_out IS NULL) > 0 AS is_active
    FROM users u
    LEFT JOIN teams t ON u.team_id = t.id
    WHERE u.id = _id;
END;
$$ LANGUAGE plpgsql;
