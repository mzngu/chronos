 const KpiCard = ({ label, value, icon: Icon, color = "text-gray-900" }: { label: string; value: string; icon?: any; color?: string }) => (
  <div className="bg-white border border-gray-100 rounded-2xl p-2 shadow-sm transition-all hover:shadow-md hover:border-blue-100 flex flex-col items-center justify-center text-center">
    <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</div>
    <div className={`text-xl font-bold ${color} flex items-center gap-2`}>
      {Icon && <Icon className="w-4 h-4 opacity-50" />}
      {value}
    </div>
  </div>
);

export default KpiCard