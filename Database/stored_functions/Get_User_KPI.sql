-- exemple d'appel de la fonction : SELECT * FROM Get_User_KPI(42, '2025-10-01', '2025-10-31');
DROP FUNCTION IF EXISTS Get_User_KPI(integer, date, date);

CREATE OR REPLACE FUNCTION Get_User_KPI(_user_id integer, _start_date date, _end_date date)
RETURNS TABLE (
    total_days_worked integer,
    total_worked_hours numeric(10,2),
    average_shift_duration numeric(10,2),
    average_clock_in time,
    average_clock_out time,
    on_time_rate numeric(5,2),
    incomplete_shift_count integer,
    missing_clock_out_rate numeric(5,2),
    overtime_hours numeric(10, 2),
    total_late_time numeric(10,2),
    total_early_leave_time numeric(10,2)
)
AS $$
BEGIN
    RETURN QUERY
    WITH 
    -- ici ce n'est que de la récupération d'infos pour le gros select qui va être renvoyé
    -- horaires attendus
    user_info AS (SELECT expected_clock_in, expected_clock_out FROM users WHERE id = _user_id),

    -- entrées de pointage de l'utilisateur
    user_clocks AS (SELECT * FROM clocks WHERE user_id = _user_id AND date BETWEEN _start_date AND _end_date),

    -- shifts complets 
    completed_shifts AS (SELECT * FROM user_clocks WHERE clock_out IS NOT NULL AND date BETWEEN _start_date AND _end_date),

    -- shifts avec arrivée à l'heure ou en avance
    punctual_shifts AS (
        SELECT c.*
        FROM user_clocks c
        JOIN user_info u ON TRUE
        WHERE c.clock_in <= u.expected_clock_in
            AND c.clock_out >= u.expected_clock_out
    ),

    -- nombre total de shifts
    total_shifts AS (SELECT COUNT(*) AS total FROM user_clocks),

    -- shifts incomplets (sans heure de fin), sans compter aujourd'hui
    incomplete_shifts AS (SELECT COUNT(*)::integer AS incomplete FROM user_clocks WHERE clock_out IS NULL AND date != CURRENT_DATE),

    -- durée attendue d’un shift en heures
    expected_duration AS (
        SELECT 
            ROUND((EXTRACT(EPOCH FROM (expected_clock_out - expected_clock_in)) / 3600.0), 2) AS expected_hours
        FROM user_info
    ),

    -- retards
    late_arrivals AS (
        SELECT 
            EXTRACT(EPOCH FROM (clock_in - u.expected_clock_in)) / 60.0 AS late_mins
        FROM completed_shifts c
        JOIN user_info u ON TRUE
        WHERE c.clock_in > u.expected_clock_in
    ),

    -- départs anticipés
    early_leaves AS (
        SELECT 
            EXTRACT(EPOCH FROM (u.expected_clock_out - clock_out)) / 60.0 AS early_leave_mins
        FROM completed_shifts c
        JOIN user_info u ON TRUE
        WHERE c.clock_out < u.expected_clock_out
    )


    SELECT
        -- nombre de jours distincts avec une présence
        (SELECT COUNT(DISTINCT date)::integer FROM user_clocks) AS total_days_worked,

        -- somme des heures travaillées
        (SELECT COALESCE(SUM(worked_hours), 0)::numeric(10,2) FROM user_clocks) AS total_worked_hours,

        -- durée moyenne d’un shift
        (SELECT COALESCE(AVG(worked_hours), 0)::numeric(10,2) FROM completed_shifts) AS average_shift_duration,

        -- heure moyenne d’arrivée
        (SELECT COALESCE(AVG(clock_in), NULL)::time FROM user_clocks WHERE clock_in IS NOT NULL) AS average_clock_in,

        -- heure moyenne de départ
        (SELECT COALESCE(AVG(clock_out), NULL)::time FROM completed_shifts) AS average_clock_out,

        -- taux de ponctualité
        ROUND(
            100.0 *
            (SELECT COUNT(*) FROM punctual_shifts)::numeric
            / GREATEST((SELECT total FROM total_shifts), 1),
        2) AS on_time_rate,

        -- nombre de shifts sans clock_out
        (SELECT incomplete FROM incomplete_shifts) AS incomplete_shift_count,

        -- taux de shifts sans clock_out
        ROUND(
            100.0 *
            (SELECT incomplete FROM incomplete_shifts)::numeric
            / GREATEST((SELECT total FROM total_shifts), 1),
        2) AS missing_clock_out_rate,

        -- heures supplémentaires totales
        (SELECT 
            -- greatest avec 0 pour ne pas compter en négatif
            COALESCE(SUM(GREATEST(c.worked_hours - e.expected_hours, 0)), 0)::numeric(10,2)
        FROM completed_shifts c, expected_duration e
        ) AS overtime_hours,

        -- total des retards (en minutes)
        (SELECT COALESCE(SUM(late_mins), 0)::numeric(10,2) FROM late_arrivals) AS total_late_time,

        -- total des départs anticipés (en minutes)
        (SELECT COALESCE(SUM(early_leave_mins), 0)::numeric(10,2) FROM early_leaves) AS total_early_leave_time;
END;
$$ LANGUAGE plpgsql;