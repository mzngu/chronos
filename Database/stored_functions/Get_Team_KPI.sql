-- exemple d'appel de la fonction : SELECT * FROM Get_Team_KPI(42, '2025-10-01', '2025-10-31');

CREATE OR REPLACE FUNCTION Get_Team_KPI(
    _team_id integer,
    _start_date date,
    _end_date date
)
RETURNS TABLE (
    total_worked_hours numeric(10,2),
    average_shift_duration numeric(10,2),
    total_overtime_hours numeric(10,2),
    team_on_time_rate numeric(5,2),
    total_late_time numeric(10,2),
    total_early_leave_time numeric(10,2),
    team_member_count integer
)
AS $$
BEGIN
    RETURN QUERY
    WITH 
    -- Membres de l’équipe
    team_users AS (
        SELECT id, expected_clock_in, expected_clock_out
        FROM users
        WHERE team_id = _team_id
    ),

    -- Clocks de l’équipe dans la période
    team_clocks AS (
        SELECT c.*, u.expected_clock_in, u.expected_clock_out
        FROM clocks c
        JOIN team_users u ON c.user_id = u.id
        WHERE c.date BETWEEN _start_date AND _end_date
    ),

    -- Shifts complets 
    completed_shifts AS (
        SELECT * FROM team_clocks
        WHERE clock_out IS NOT NULL
    ),

    -- Shifts ponctuels
    punctual_shifts AS (
        SELECT *
        FROM completed_shifts
        WHERE clock_in <= expected_clock_in AND clock_out >= expected_clock_out
    ),

    -- Retards (en minutes)
    late_shifts AS (
        SELECT 
            EXTRACT(EPOCH FROM (clock_in - expected_clock_in)) / 60.0 AS late_mins
        FROM completed_shifts
        WHERE clock_in IS NOT NULL AND clock_in > expected_clock_in
    ),

    -- départs anticipés (en minutes)
    early_leave_shifts AS ( 
        SELECT 
            EXTRACT(EPOCH FROM (expected_clock_out - clock_out)) / 60.0 AS early_leave_mins
        FROM completed_shifts
        WHERE clock_out IS NOT NULL AND clock_out < expected_clock_out
    ),

    -- Heures supplémentaires (en minutes)
    overtime_per_shift AS (
        SELECT 
            GREATEST(
                worked_hours - ROUND(EXTRACT(EPOCH FROM (expected_clock_out - expected_clock_in)) / 60.0, 2),
                0
            ) AS overtime
        FROM completed_shifts
    )

SELECT
    -- total d'heures travaillées
    (SELECT COALESCE(SUM(worked_hours), 0)::numeric(10,2) FROM completed_shifts),

    -- durée moyenne d’un shift
    (SELECT COALESCE(AVG(worked_hours), 0)::numeric(10,2) FROM completed_shifts),

    -- somme des heures supplémentaires
    (SELECT COALESCE(SUM(overtime), 0)::numeric(10,2) FROM overtime_per_shift),

    -- taux de ponctualité global
    ROUND(
        100.0 * (SELECT COUNT(*) FROM punctual_shifts)::numeric
        / GREATEST((SELECT COUNT(*) FROM completed_shifts), 1),
        2
    ),

    -- retard total
    (SELECT COALESCE(SUM(late_mins), 0)::numeric(10,2) FROM late_shifts),

    -- départs anticipés totaux
    (SELECT COALESCE(SUM(early_leave_mins), 0)::numeric(10,2) FROM early_leave_shifts),

    -- nombre de membres dans l’équipe
    (SELECT COUNT(*)::integer FROM team_users);
END;
$$ LANGUAGE plpgsql;
