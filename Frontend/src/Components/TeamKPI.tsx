import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Users, BarChart3, Clock, Zap, AlertTriangle } from "lucide-react";
import { formatDate } from "../utils/formatting";
import KpiCard from "./ui/KpiCard";

interface TeamKPIProps {
  data: {
    start_date: Date;
    end_date: Date;
    total_worked_hours: string;
    average_shift_duration: string;
    total_overtime_hours: string;
    team_on_time_rate: string;
    total_late_time: string;
    total_early_leave_time: string;
    team_member_count: string;
  };
  onDateChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    type: string
  ) => void;
}

const COLORS = ["#3b82f6", "#e2e8f0"];

const TeamKPI: React.FC<TeamKPIProps> = ({ data, onDateChange }) => {
  const onTimeRateValue = parseFloat(data.team_on_time_rate) || 0;

  const punctualityData = [
    { name: "Punctual", value: onTimeRateValue },
    { name: "Non-punctual", value: 100 - onTimeRateValue },
  ];

  const timeLossData = [
    { name: "Lateness", value: parseFloat(data.total_late_time) || 0 },
    {
      name: "Early Leave",
      value: parseFloat(data.total_early_leave_time) || 0,
    },
  ];

  return (
    <div className="w-full h-full mx-auto flex flex-col space-y-4 -mt-2">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg">
            <BarChart3 className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
            Team Performance
          </h2>
        </div>

        {onDateChange && (
          <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 ml-2">
              Period
            </span>
            <div className="flex items-center gap-2">
              <input
                type="date"
                className="text-sm border-none focus:ring-0 cursor-pointer text-gray-700 font-medium"
                value={formatDate(data.start_date)}
                onChange={(e) => onDateChange(e, "start")}
              />
              <span className="text-gray-300">→</span>
              <input
                type="date"
                className="text-sm border-none focus:ring-0 cursor-pointer text-gray-700 font-medium"
                value={formatDate(data.end_date)}
                onChange={(e) => onDateChange(e, "end")}
              />
            </div>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 flex-grow">
        <div className="space-y-8">
          {/* Main Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <KpiCard
              label="Members"
              value={data.team_member_count}
              icon={Users}
              color="text-blue-600"
            />
            <KpiCard
              label="On-Time"
              value={`${onTimeRateValue.toFixed(1)}%`}
              icon={Zap}
              color="text-emerald-600"
            />
            <KpiCard
              label="Total Vol."
              value={`${parseFloat(data.total_worked_hours).toFixed(0)}h`}
              icon={Clock}
            />
            <KpiCard
              label="Overtime"
              value={`${parseFloat(data.total_overtime_hours).toFixed(0)}h`}
              icon={AlertTriangle}
              color="text-orange-600"
            />
          </div>

          {/* Time Loss Visualization */}
          <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm flex flex-col transition-all hover:shadow-md">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-8 flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              Time Loss Distribution (min)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={timeLossData}
                  margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f3f4f6"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#9ca3af", fontSize: 12, fontWeight: 600 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#9ca3af", fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: "#f9fafb" }}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={60}>
                    {timeLossData.map((_, index) => (
                      <Cell
                        key={index}
                        fill={index === 0 ? "#ef4444" : "#fb923c"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Additional details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm text-center">
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                Avg Shift
              </div>
              <div className="text-lg font-bold text-gray-900">
                {parseFloat(data.average_shift_duration).toFixed(1)}h
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm text-center">
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                Total Overtime
              </div>
              <div className="text-lg font-bold text-gray-900">
                {parseFloat(data.total_overtime_hours).toFixed(1)}h
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {/* Punctuality Chart */}
          <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm flex flex-col transition-all hover:shadow-md h-full">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-8 flex items-center">
              <Zap className="w-4 h-4 mr-2" />
              Punctuality Rate
            </h3>
            <div className="flex flex-col lg:flex-row items-center gap-8 justify-center flex-grow">
              <div className="flex-1 w-full h-64 relative max-w-[280px]">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={punctualityData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      stroke="none"
                    >
                      {punctualityData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "none",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-black text-gray-900">
                    {onTimeRateValue.toFixed(1)}%
                  </span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">
                    On-Time
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-4 w-full lg:w-48">
                {punctualityData.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[i % COLORS.length] }}
                      />
                      <span className="text-sm text-gray-500 font-medium">
                        {item.name}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-gray-900">
                      {item.value.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamKPI;
