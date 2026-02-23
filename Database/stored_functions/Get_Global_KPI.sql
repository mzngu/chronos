-- Exemple d'appel : SELECT * FROM Get_Global_KPI('2025-10-01', '2025-10-15');

DROP FUNCTION IF EXISTS Get_Global_KPI(date, date);

CREATE OR REPLACE FUNCTION Get_Global_KPI(
    _start_date date,
    _end_date date
)
RETURNS TABLE (
    total_employees integer,
    total_managers integer,
    total_worked_hours numeric(10,2),
    average_daily_hours numeric(10,2),
    global_on_time_rate numeric(5,2),
    average_clock_in time,
    average_clock_out time,
    total_overtime_hours numeric(10,2),
    team_usage JSONB,
    late_distribution JSONB,
    top_performers JSONB,
    low_performers JSONB
)
AS $$
BEGIN
RETURN QUERY
WITH 

-- Tous les utilisateurs actifs (exclut les admins)
all_users AS (
    SELECT id, role, expected_clock_in, expected_clock_out, team_id,
           first_name || ' ' || last_name AS full_name
    FROM users
    WHERE role != 'admin'
),

-- Clocks sur la période pour ces utilisateurs
period_clocks AS (
    SELECT c.*, u.expected_clock_in, u.expected_clock_out, u.team_id, u.full_name
    FROM clocks c
    JOIN all_users u ON c.user_id = u.id
    WHERE c.date BETWEEN _start_date AND _end_date
),

-- Shifts complets (clock_out non null)
completed_shifts AS (
    SELECT *,
        EXTRACT(EPOCH FROM (clock_in - expected_clock_in))/60.0 AS late_mins,
        EXTRACT(EPOCH FROM (expected_clock_out - clock_out))/60.0 AS early_leave_mins
    FROM period_clocks
    WHERE clock_out IS NOT NULL
),

-- Shifts ponctuels
punctual_shifts AS (
    SELECT *
    FROM completed_shifts
    WHERE clock_in <= expected_clock_in
      AND clock_out >= expected_clock_out
),

-- Heures supplémentaires (arrivée avant ou départ tard)
overtime AS (
    SELECT 
        GREATEST(EXTRACT(EPOCH FROM (clock_out - expected_clock_out))/3600.0,0)
        +
        GREATEST(EXTRACT(EPOCH FROM (expected_clock_in - clock_in))/3600.0,0) AS extra_hours
    FROM completed_shifts
),

-- Heures totales par équipe
team_hours AS (
    SELECT team_id, SUM(worked_hours) AS worked
    FROM completed_shifts
    GROUP BY team_id
),

-- Ponctualité par utilisateur
user_punctuality AS (
    SELECT 
        u.id,
        u.full_name,
        COALESCE(ROUND(
            100.0 * SUM(
                CASE WHEN c.clock_in <= u.expected_clock_in 
                     AND c.clock_out >= u.expected_clock_out 
                     THEN 1 ELSE 0 END
            ) / NULLIF(COUNT(c.id),0),2
        ),0) AS on_time_rate
    FROM all_users u
    LEFT JOIN completed_shifts c ON c.user_id = u.id
    WHERE c.id IS NOT NULL
    GROUP BY u.id, u.full_name
),

-- Top 3 performers
top_perf AS (
    SELECT jsonb_agg(u) AS data
    FROM (
        SELECT * FROM user_punctuality
        ORDER BY on_time_rate DESC
        LIMIT 3
    ) u
),

-- Low 3 performers
low_perf AS (
    SELECT jsonb_agg(u) AS data
    FROM (
        SELECT * FROM user_punctuality
        ORDER BY on_time_rate ASC
        LIMIT 3
    ) u
)

SELECT
    -- total employés et managers
    (SELECT COUNT(*)::integer FROM all_users) AS total_employees,
    (SELECT COUNT(*)::integer FROM all_users WHERE role='manager') AS total_managers,

    -- total heures travaillées
    (SELECT COALESCE(SUM(worked_hours),0)::numeric(10,2) FROM completed_shifts),

    -- heures moyennes
    (SELECT COALESCE(SUM(worked_hours) / NULLIF((SELECT COUNT(*) FROM completed_shifts), 0), 0)::numeric(10,2) FROM completed_shifts),

    -- taux de ponctualité global
    ROUND(
        100.0 * (SELECT COUNT(*) FROM punctual_shifts)::numeric
        / GREATEST((SELECT COUNT(*) FROM completed_shifts),1),
    2) AS global_on_time_rate,

    -- heures moyennes clock-in / clock-out
    (SELECT COALESCE(AVG(clock_in),NULL)::time FROM completed_shifts),
    (SELECT COALESCE(AVG(clock_out),NULL)::time FROM completed_shifts),

    -- heures supplémentaires globales
    (SELECT COALESCE(SUM(extra_hours),0)::numeric(10,2) FROM overtime),

    -- utilisation des équipes
    (SELECT jsonb_agg(
        jsonb_build_object(
            'team_id', t.id,
            'team_name', t.name,
            'worked_hours', COALESCE(th.worked,0),
            'percentage', ROUND(100.0 * COALESCE(th.worked,0)/GREATEST((SELECT SUM(worked) FROM team_hours),1),2)
        )
    )
    FROM teams t
    LEFT JOIN team_hours th ON t.id = th.team_id
    ) AS team_usage,

    -- distribution des retards
    (SELECT jsonb_build_object(
        'lt_5_min', COUNT(*) FILTER (WHERE late_mins > 0 AND late_mins < 5),
        'lt_15_min', COUNT(*) FILTER (WHERE late_mins >=5 AND late_mins <15),
        'gte_15_min', COUNT(*) FILTER (WHERE late_mins >=15)
    )
    FROM completed_shifts
    ) AS late_distribution,

    -- top et low performers
    (SELECT data FROM top_perf) AS top_performers,
    (SELECT data FROM low_perf) AS low_performers;

END;
$$ LANGUAGE plpgsql;
