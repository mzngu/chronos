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
  CartesianGrid

} from "recharts";
import { Users, BarChart3 } from "lucide-react";
import { formatDate } from "../utils/formatting";
import KpiCard from "./ui/KpiCard";

interface TeamUtilization {
  team: string;
  hours: number;
  percentage: number;
}

interface GeneralKPIProps {
  data: {
    start_date: Date;
    end_date: Date;
    total_worked_hours: number;
    teams_utilization: TeamUtilization[];
    late_distribution: {
      "<5min": number;
      "<15min": number;
      ">15min": number;
    };
    top_performers: { name: string; score: number }[];
    low_performers: { name: string; score: number }[];
    total_employees: number;
    total_managers: number;
    avg_daily_hours: number;
    presence_rate: number;
    absenteeism_rate: number;
    avg_clock_in: string;
    avg_clock_out: string;
    overtime_hours: number;
    overtime_rate: number;
  };
  onDateChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    type: string
  ) => void;
}

const COLORS = ["#3b82f6", "#60a5fa", "#93c5fd", "#e2e8f0"];
const REDS = ["#ef4444", "#f87171", "#fca5a5"];

const GeneralKPI: React.FC<GeneralKPIProps> = ({ data, onDateChange }) => {
  const lateData = [
    { name: "<5 min", value: data.late_distribution["<5min"] },
    { name: "<15 min", value: data.late_distribution["<15min"] },
    { name: ">15 min", value: data.late_distribution[">15min"] },
  ];

  const pieData = data.teams_utilization.map(t => ({
    name: t.team,
    value: t.percentage,
  }));

  return (
    <div className="w-full h-full mx-auto flex flex-col space-y-4">
      {/* header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg">
            <BarChart3 className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
            Organization Dashboard
          </h2>
        </div>

        <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 ml-2">Period</span>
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

      {/* body */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 flex-grow">

        <div className="space-y-4">
          {/* Main Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <KpiCard label="Employees" value={data.total_employees.toString()} icon={Users} color="text-blue-600" />
            <KpiCard label="Punctuality" value={`${data.presence_rate.toFixed(1)}%`} color="text-emerald-600" />
            <KpiCard label="Daily Vol." value={`${data.avg_daily_hours?.toFixed(1)}h`} />
            <KpiCard label="Overtime" value={`${data.overtime_hours?.toFixed(0)}h`} color="text-orange-600" />
          </div>

          {/* Performance Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <PerformanceList
              title="Top Talents"
              data={data.top_performers}
              color="text-emerald-600"
              bgColor="bg-emerald-50/50"
            />
            <PerformanceList
              title="Attention Required"
              data={data.low_performers}
              color="text-red-600"
              bgColor="bg-red-50/50"
            />
          </div>

          {/* Additional details */}
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-4">
            <KpiCard label="Start Avg." value={data.avg_clock_in?.slice(0, 5)} />
            <KpiCard label="End Avg." value={`${data.presence_rate.toFixed(1)}%`}/>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-8">
          {/* Team Utilization */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col transition-all hover:shadow-md h-full">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center mb-4">
              <Users className="w-4 h-4 mr-2" />
              Team Allocation
            </h3>
            <div className="flex flex-col lg:flex-row items-center gap-8">
              <div className="flex-1 w-full h-64 relative">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      stroke="none"
                    >
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-black text-gray-900">{data.total_worked_hours?.toFixed(0)}h</span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Total</span>
                </div>
              </div>
              <div className="flex flex-col gap-3 w-full lg:w-48 overflow-y-auto max-h-64 pr-2">
                {data.teams_utilization.map((team, i) => (
                  <div key={team.team} className="flex items-center justify-between text-sm group">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-gray-600 font-medium truncate max-w-[100px]">{team.team}</span>
                    </div>
                    <span className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{team.percentage?.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom charts Row */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col transition-all hover:shadow-md">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-8">Punctuality Dynamics</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: "Punctual", value: data.presence_rate },
                  { name: "Non-punctual", value: data.absenteeism_rate },
                ]}
                margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} domain={[0, 100]} />
                <Tooltip cursor={{ fill: '#f9fafb' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={60}>
                  {[{ name: "p" }, { name: "a" }].map((_, index) => (
                    <Cell key={index} fill={index === 0 ? "#3b82f6" : "#f3f4f6"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col transition-all hover:shadow-md">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-8">Lateness Severity</h3>
          <div className="flex flex-col md:flex-row gap-8 items-center">
            <div className="flex-1 h-64 w-full relative">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={lateData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    stroke="none"
                  >
                    {lateData.map((_, i) => (
                      <Cell key={i} fill={REDS[i % REDS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col gap-4 w-full md:w-48">
              {lateData.map((item, i) => (
                <div key={i} className="flex items-center justify-between group">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: REDS[i % REDS.length] }} />
                    <span className="text-sm text-gray-500 font-medium">{item.name}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{item.value} <span className="text-[10px] text-gray-400">total</span></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneralKPI;

const PerformanceList = ({ title, data, color, bgColor }: { title: string; data: { name: string; score: number }[]; color: string; bgColor: string }) => (
  <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col transition-all hover:shadow-md">
    <h3 className={`text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2 ${color}`}>
      <div className={`w-2 h-2 rounded-full ${color.replace('text', 'bg')}`} />
      {title}
    </h3>
    <div className="space-y-3 h-32 max-h-32 overflow-y-auto pr-2">
      {data.length > 0 ? data.map((p, i) => (
        <div key={i} className={`flex items-center justify-between p-3 rounded-xl ${bgColor} transition-transform hover:scale-[1.02]`}>
          <span className="font-bold text-gray-900 text-sm truncate max-w-[120px]">{p.name}</span>
          <span className={`text-sm font-black ${color}`}>{p.score.toFixed(1)}%</span>
        </div>
      )) : (
        <div className="text-xs text-gray-400 italic py-4">No data available</div>
      )}
      {data.length === 1 && <p className='text-center -mt-4 text-2xl text-neutral-500'>...</p>}
    </div>
  </div>
);
