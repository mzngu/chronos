-- exemple d'appel de la fonction : SELECT * FROM Team_Active_Status(42);
-- NON UTILISÉE POUR L'INSTANT 
-- déplacé dans les fonctions get des teams


CREATE OR REPLACE FUNCTION Team_Active_Status(
    _team_id integer
)
RETURNS TABLE (
    active_count integer,
    inactive_count integer
)
AS $$
BEGIN
    RETURN QUERY
    WITH team_members AS (
        SELECT id
        FROM users
        WHERE team_id = _team_id
    ),
    active_members AS (
        SELECT DISTINCT user_id
        FROM clocks
        WHERE clock_out IS NULL
            AND date = CURRENT_DATE
            AND user_id IN (SELECT id FROM team_members)
    )
    SELECT
        (SELECT COUNT(*)::integer FROM active_members) AS active_count,
        (SELECT COUNT(*)::integer FROM team_members) - (SELECT COUNT(*)::integer FROM active_members) AS inactive_count;
END;
$$ LANGUAGE plpgsql;
