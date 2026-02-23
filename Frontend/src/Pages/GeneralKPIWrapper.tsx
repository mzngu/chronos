import GeneralKPI from "../Components/GeneralKPI";
import { useState, useEffect } from "react";
import General from "../services/General";
const GeneralKPIWrapper = () => {
  const date = new Date();
  const [startDate, setStartDate] = useState<Date>(
    new Date(date.getFullYear(), date.getMonth(), 1)
  ); // start of month
  const [endDate, setEndDate] = useState<Date>(
    new Date(date.getFullYear(), date.getMonth() + 1, 0)
  ); // end of month

  // KPI
  const [KPIData, setKPIData] = useState<any>(null);

  useEffect(() => {
    const fetchKPI = async () => {
      try {
        const res = await General.getGeneralKPI(startDate, endDate);
        const raw = res.data?.[0];

        //mock
        // const raw = {
        //   total_employees: 42,
        //   total_managers: 4,
        //   total_worked_hours: "685.50",
        //   average_daily_hours: "22.11",
        //   global_on_time_rate: "81.40",
        //   average_clock_in: "08:56:32",
        //   average_clock_out: "17:03:21",
        //   total_overtime_hours: "58.75",
        //   team_usage: [
        //     {
        //       team_id: 2,
        //       team_name: "Production",
        //       worked_hours: 288.75,
        //       percentage: 42.12,
        //     },
        //     {
        //       team_id: 3,
        //       team_name: "Maintenance",
        //       worked_hours: 180.5,
        //       percentage: 26.3,
        //     },
        //     {
        //       team_id: 4,
        //       team_name: "Qualité",
        //       worked_hours: 216.25,
        //       percentage: 31.6,
        //     },
        //   ],
        //   late_distribution: {
        //     lt_5_min: 12,
        //     lt_15_min: 7,
        //     gte_15_min: 3,
        //   },
        //   top_performers: [
        //     { id: 12, full_name: "Alice Dupont", on_time_rate: 98.4 },
        //     { id: 5, full_name: "John Doe", on_time_rate: 95.1 },
        //   ],
        //   low_performers: [
        //     { id: 9, full_name: "Bob Martin", on_time_rate: 42.3 },
        //   ],
        // };

        //transform API shape → GeneralKPI shape
        const normalized = {
          start_date: startDate,
          end_date: endDate,
          total_worked_hours: parseFloat(raw.total_worked_hours),
          avg_daily_hours: parseFloat(raw.average_daily_hours),
          presence_rate: parseFloat(raw.global_on_time_rate), // using on_time_rate as proxy for presence
          absenteeism_rate: 100 - parseFloat(raw.global_on_time_rate),
          avg_clock_in: raw.average_clock_in,
          avg_clock_out: raw.average_clock_out,
          overtime_hours: parseFloat(raw.total_overtime_hours),
          overtime_rate: 0, // you can calculate if needed

          total_employees: raw.total_employees,
          total_managers: raw.total_managers,

          teams_utilization:
            raw.team_usage?.map((t: any) => ({
              team: t.team_name,
              hours: t.worked_hours,
              percentage: t.percentage,
            })) ?? [],

          late_distribution: {
            "<5min": raw.late_distribution.lt_5_min,
            "<15min": raw.late_distribution.lt_15_min,
            ">15min": raw.late_distribution.gte_15_min,
          },

          top_performers:
            raw.top_performers?.map((p: any) => ({
              name: p.full_name,
              score: p.on_time_rate,
            })) ?? [],
          low_performers:
            raw.low_performers?.map((p: any) => ({
              name: p.full_name,
              score: p.on_time_rate,
            })) ?? [],
        };

        setKPIData(normalized);
      } catch (error) {
        console.error(error);
        alert("impossible de charger les KPIs globaux");
      }
    };

    fetchKPI();
  }, [startDate, endDate]);

  // changer la date pour les kpis
  const handleChangeDate = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    type: string
  ) => {
    const value = new Date(e.target.value);
    if (type === "start") setStartDate(value);
    if (type === "end") setEndDate(value);
  };

  return (
    <div className="flex-grow flex p-3 justify-center items-center bg-gray-50/50 min-h-full">
      <div className="w-full max-w-7xl h-full">
        {KPIData ? (
          <GeneralKPI data={KPIData} onDateChange={handleChangeDate} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400 animate-pulse text-xl font-bold">
            Gathering organization statistics...
          </div>
        )}
      </div>
    </div>
  );
};

export default GeneralKPIWrapper;
