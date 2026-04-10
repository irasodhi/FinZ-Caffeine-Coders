interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  subtitleColor?: string;
  gradient?: string;
}

export function StatCard({ title, value, subtitle, subtitleColor = "text-blue-400", gradient }: StatCardProps) {
  return (
    <div className={`bg-[#161822] rounded-xl p-6 border border-[#222635] hover:border-[#3A3F58] transition-colors`}>
      <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-widest mb-3">{title}</h3>
      <div className="text-3xl font-bold text-white mb-2">{value}</div>
      <div className={`text-sm font-medium ${subtitleColor}`}>{subtitle}</div>
    </div>
  );
}
