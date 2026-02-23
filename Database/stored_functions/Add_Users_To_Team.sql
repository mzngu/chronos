-- exemple d'appel de la fonction : SELECT Add_Users_To_Team(1, ARRAY[2,3,4]);

CREATE OR REPLACE FUNCTION Add_Users_To_Team(
    p_team_id INTEGER,
    p_user_ids INTEGER[]
) RETURNS BOOLEAN AS $$
DECLARE
    team_exists BOOLEAN;
    updated_count INTEGER;
BEGIN
    -- Vérifier l'existence de l'équipe
    SELECT EXISTS(SELECT 1 FROM teams WHERE id = p_team_id)
    INTO team_exists;

    IF NOT team_exists THEN
        RETURN FALSE;
    END IF;

    -- Mise à jour des utilisateurs
    UPDATE users
    SET team_id = p_team_id,
        updated_at = NOW()
    WHERE id = ANY(p_user_ids);

    GET DIAGNOSTICS updated_count = ROW_COUNT;

    -- Si aucune ligne mise à jour, on considère que l'opération échoue
    IF updated_count = 0 THEN
        RETURN FALSE;
    END IF;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

