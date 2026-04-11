import { motion } from "framer-motion";

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  subtitleColor?: string;
  gradient?: string;
}

export function StatCard({ title, value, subtitle, subtitleColor = "text-blue-400", gradient }: StatCardProps) {
  return (
    <motion.div 
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300 }}
      className="glass-panel p-6 border border-white/10 hover:border-indigo-500/30 transition-all rounded-3xl"
    >
      <h3 className="text-gray-400 text-[11px] font-bold uppercase tracking-[0.2em] mb-3">{title}</h3>
      <div className={`text-4xl font-extrabold mb-2 ${gradient ? gradient : "text-white"}`}>{value}</div>
      <div className={`text-sm font-semibold ${subtitleColor}`}>{subtitle}</div>
    </motion.div>
  );
}
