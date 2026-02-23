-- exemple d'appel de la fonction : SELECT Get_Team_User_Count(5);
-- NON UTILISÉE POUR L'INSTANT 
-- déplacé dans les fonctions get des teams

CREATE OR REPLACE FUNCTION Get_Team_User_Count(
    _team_id integer
)
RETURNS integer
AS $$
DECLARE
    user_count integer;
BEGIN
    SELECT COUNT(*)::integer INTO user_count
    FROM users
    WHERE team_id = _team_id;

    RETURN user_count;
END;
$$ LANGUAGE plpgsql;