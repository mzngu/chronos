-- exemple d'appel de la fonction : SELECT * FROM Get_Single_Team(1);
DROP FUNCTION IF EXISTS get_single_team(integer);
CREATE OR REPLACE FUNCTION Get_Single_Team(_team_id integer)
RETURNS TABLE (
    id integer,
    name varchar,
    description varchar,
    manager_id integer,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    manager_name varchar,
    team_member_count integer,
    team_active_members integer
)
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        t.*,
        CONCAT(u.first_name, ' ', u.last_name)::varchar AS manager_name,
        (SELECT COUNT(*)::integer FROM users us WHERE us.team_id = t.id) AS team_member_count,
        (SELECT COUNT(*)::integer FROM clocks c WHERE c.user_id IN (SELECT us2.id FROM users us2 WHERE us2.team_id = t.id) AND c.date = CURRENT_DATE AND c.clock_in IS NOT NULL AND c.clock_out IS NULL) AS team_active_members
    FROM teams t
    LEFT JOIN users u ON u.id = t.manager_id
    WHERE t.id = _team_id;
END;
$$ LANGUAGE plpgsql;
