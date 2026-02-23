import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Calendar } from "lucide-react";

import { formatDate } from "../utils/formatting";

/* exemple d'utilisation
const testData = {
    start_date: new Date("2025-10-01"),
    end_date: new Date("2025-10-31"),
    total_days_worked: "21",
    total_worked_hours: "167.50",
    average_shift_duration: "7.98",
    average_clock_in: "08:11:00",
    average_clock_out: "17:02:00",
    on_time_rate: "88.6",
    incomplete_shift_count: "2",
    missing_clock_out_rate: "4.1",
    overtime_hours: "9.75",
    total_late_time: "85.0", // minutes
    total_early_leave_time: "32.0", // minutes
  };


<EmployeeKPI data={testData}/>

*/



interface EmployeeKPIProps {
  simple?: boolean;
  data: {
    start_date: Date;
    end_date: Date;
    total_days_worked: string;
    total_worked_hours: string;
    average_shift_duration: string;
    average_clock_in: string;
    average_clock_out: string;
    on_time_rate: string;
    incomplete_shift_count: string;
    missing_clock_out_rate: string;
    overtime_hours: string;
    total_late_time: string;
    total_early_leave_time: string;
  };
  onDateChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>, type: string) => void;
}

const EmployeeKPI: React.FC<EmployeeKPIProps> = ({ data, simple, onDateChange }) => {

  //formattage des données
  const formatNumber = (val: number | string | undefined, decimals = 2) => {
    const n = val == null ? NaN : (typeof val === "number" ? val : parseFloat(String(val)));
    return isNaN(n) ? "-" : n.toFixed(decimals);
  };

  const formatHours = (val: number | string | undefined) => `${formatNumber(val)} h`;

  const formatMinutes = (val: number | string | undefined) => `${formatNumber(val, 0)} min`;

  const formatPercent = (val: number | string | undefined) => {
    const n = val == null ? NaN : (typeof val === "number" ? val : parseFloat(String(val)));
    return isNaN(n) ? "-" : `${n.toFixed(1)}%`;
  };

  const onTimeRateValue = parseFloat(data.on_time_rate) || 0;

  const onTimeData = [
    { name: "Punctual", value: onTimeRateValue },
    { name: "Late", value: 100 - onTimeRateValue },
  ];

  const COLORS = ["#3b82f6", "#f3f4f6"];

  const kpis = !simple ? [
    { label: "Days worked", value: data.total_days_worked },
    { label: "Total hours", value: formatHours(data.total_worked_hours) },
    { label: "Avg. shift duration", value: formatHours(data.average_shift_duration) },
    { label: "Avg. start hour", value: data.average_clock_in?.slice(0, 5) },
    { label: "Avg. leave hour", value: data.average_clock_out?.slice(0, 5) },
    { label: "Punctuality rate", value: formatPercent(data.on_time_rate) },
    { label: "Incomplete rate", value: formatPercent(data.missing_clock_out_rate) },
    { label: "Total late time", value: formatMinutes(data.total_late_time) },
    { label: "Total early leave", value: formatMinutes(data.total_early_leave_time) },
  ] : [
    { label: "Days worked", value: data.total_days_worked },
    { label: "Total hours", value: formatHours(data.total_worked_hours) },
    { label: "Avg. shift duration", value: formatHours(data.average_shift_duration) },
  ];

  return (
    <div className="w-full">
      {!simple &&
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 -mt-2 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
              Performance Analytics
            </h2>
          </div>
          <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 ml-2">Timeframe</span>
            <div className="flex items-center gap-2">
              <input type="date" className="text-sm border-none focus:ring-0 cursor-pointer text-gray-700 font-medium"
                value={formatDate(data.start_date)}
                onChange={(e) => onDateChange(e, "start")}
              />
              <span className="text-gray-300">→</span>
              <input type="date" className="text-sm border-none focus:ring-0 cursor-pointer text-gray-700 font-medium"
                value={formatDate(data.end_date)}
                onChange={(e) => onDateChange(e, "end")}
              />
            </div>
          </div>
        </div>
      }

      <div className="flex flex-col lg:flex-row gap-3 items-stretch mb-6">
        <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm flex-1 flex flex-col items-center justify-center transition-all hover:border-blue-100 hover:shadow-md">
          <h3 className="font-bold text-gray-400 uppercase tracking-widest mb-2">
            Global Punctuality
          </h3>
          <div className="w-36 h-36 relative">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={onTimeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={65}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {onTimeData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      className="transition-all duration-300 transform"
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(val: number | string) => {
                    const n = typeof val === "number" ? val : parseFloat(String(val));
                    return isNaN(n) ? "-" : [`${n.toFixed(1)}%`, "Rate"];
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-gray-900 leading-none">
                {formatPercent(data.on_time_rate)}
              </span>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter mt-0.5">
                On Time
              </span>
            </div>
          </div>
        </div>

        {!simple &&
          <div className="flex-1 grid grid-cols-2 gap-3">
            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center text-center transition-all hover:border-orange-100 hover:shadow-md">
              <div className="font-bold text-gray-400 uppercase tracking-widest mb-1.5">Overtime</div>
              <div className="flex-1 flex items-center justify-center">
                <div className="text-2xl font-black text-orange-600">
                  {formatHours(data.overtime_hours)}
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center text-center transition-all hover:border-red-100 hover:shadow-md">
              <div className="font-bold text-gray-400 uppercase tracking-widest mb-1.5">Incomplete Shifts</div>
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="text-2xl font-black text-red-600">
                  {data.incomplete_shift_count}
                </div>
              </div>
            </div>
          </div>
        }
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi, idx) => (
          <div
            key={idx}
            className={`bg-white rounded-2xl ${simple ? "p-6" : "p-5"} border border-gray-100 shadow-sm transition-all hover:shadow-md hover:border-blue-50 group flex flex-col items-center text-center`}
          >
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 group-hover:text-blue-500 transition-colors">
              {kpi.label}
            </div>
            <div className="text-xl font-bold text-gray-900">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmployeeKPI;
