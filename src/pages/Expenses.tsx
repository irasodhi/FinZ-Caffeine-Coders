import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Coffee, ShoppingBag, Zap, CreditCard, Beef, Utensils, Hash, Plus,
  TrendingDown, TrendingUp, ArrowUpRight, BarChart2, Activity, Wallet
} from "lucide-react";

import { getChain, getWeeklyStats, getTotalSpent } from "../services/transactionService";
import AddExpenseModal from "../components/AddExpenseModal";


/* ─── Mini Sparkline SVG ─── */
function Sparkline({ data, color }: { data: number[]; color: string }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
  const w = 100, h = 32;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 4) - 2}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: '80px', height: '32px' }}>
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─── Animated Bar Chart ─── */
function SpendingBar({ label, amount, max, color }: { label: string; amount: number; max: number; color: string }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth((amount / max) * 100), 200);
    return () => clearTimeout(t);
  }, [amount, max]);
  return (
    <div style={{ marginBottom: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ fontSize: '12px', color: 'var(--white2)', fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: '12px', color: 'var(--white)', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>₹{amount.toLocaleString('en-IN')}</span>
      </div>
      <div style={{ height: '6px', background: 'var(--bg4)', borderRadius: '6px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${width}%`, background: color, borderRadius: '6px', transition: 'width 1.2s cubic-bezier(0.16, 1, 0.3, 1)' }} />
      </div>
    </div>
  );
}

/* ─── Donut Chart ─── */
function DonutChart({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  let offset = 0;
  const r = 54, c = 2 * Math.PI * r;
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setTimeout(() => setMounted(true), 100); }, []);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={r} fill="none" stroke="var(--bg4)" strokeWidth="12" />
        {segments.map((seg, i) => {
          const dash = (seg.value / total) * c;
          const gap = c - dash;
          const el = (
            <circle
              key={i} cx="65" cy="65" r={r}
              fill="none" stroke={seg.color} strokeWidth="12"
              strokeDasharray={mounted ? `${dash} ${gap}` : `0 ${c}`}
              strokeDashoffset={-offset * (c / total) + c * 0.25}
              style={{ transition: 'stroke-dasharray 1.4s cubic-bezier(0.16, 1, 0.3, 1)', transformOrigin: 'center', transform: 'rotate(-90deg)' }}
              strokeLinecap="round"
            />
          );
          offset += seg.value;
          return el;
        })}
        <text x="65" y="60" textAnchor="middle" fill="var(--white)" fontSize="16" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {total > 0 ? `${((segments[0].value / total) * 100).toFixed(0)}%` : '–'}
        </text>
        <text x="65" y="78" textAnchor="middle" fill="var(--white3)" fontSize="9" fontWeight="600" letterSpacing="1">
          {segments[0]?.label.toUpperCase()}
        </text>
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {segments.map((seg, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: seg.color, flexShrink: 0 }} />
            <span style={{ fontSize: '11px', color: 'var(--white2)', fontWeight: 500 }}>{seg.label}</span>
            <span style={{ fontSize: '11px', color: 'var(--white)', fontWeight: 700, marginLeft: 'auto', fontFamily: 'JetBrains Mono, monospace' }}>
              {total > 0 ? `${((seg.value / total) * 100).toFixed(0)}%` : '0%'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
const Expenses = () => {
  const [chain, setChain] = useState(getChain());
  const stats = getWeeklyStats();
  const reversedChain = [...chain].reverse();
  const [mounted, setMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => { 
    setTimeout(() => setMounted(true), 50); 
  }, []);

  const refreshData = () => {
    setChain([...getChain()]);
  };


  const getIcon = (category: string) => {
    const c = category.toLowerCase();
    if (c.includes('food') || c.includes('burger')) return { icon: <Utensils size={18} />, color: '#ff9800', bg: 'rgba(255,152,0,0.12)' };
    if (c.includes('coffee')) return { icon: <Coffee size={18} />, color: '#a0856c', bg: 'rgba(160,133,108,0.12)' };
    if (c.includes('shopping')) return { icon: <ShoppingBag size={18} />, color: '#e91e63', bg: 'rgba(233,30,99,0.12)' };
    if (c.includes('electricity') || c.includes('utility')) return { icon: <Zap size={18} />, color: '#f0c040', bg: 'rgba(240,192,64,0.12)' };
    if (c.includes('meat') || c.includes('beef')) return { icon: <Beef size={18} />, color: '#f44336', bg: 'rgba(244,67,54,0.12)' };
    return { icon: <CreditCard size={18} />, color: '#6c7bf7', bg: 'rgba(108,123,247,0.12)' };
  };

  // Derived category totals for charts
  const categoryTotals: Record<string, number> = {};
  chain.forEach(b => {
    const cat = b.category || 'Other';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + b.amount;
  });
  const sortedCats = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const maxCat = sortedCats[0]?.[1] || 1;
  const catColors = ['#6c7bf7', '#34c77b', '#e5a63b', '#f0564a', '#5b93e8', '#a78bfa'];

  const donutSegments = sortedCats.slice(0, 4).map((c, i) => ({
    label: c[0], value: c[1], color: catColors[i]
  }));

  const sparkData = reversedChain.slice(0, 7).map(b => b.amount).reverse();

  const cardStyle = {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: '16px',
    padding: '24px',
    opacity: mounted ? 1 : 0,
    transform: mounted ? 'translateY(0)' : 'translateY(16px)',
    transition: 'opacity 0.5s ease, transform 0.5s ease',
  };

  return (
    <div style={{ padding: '32px 36px 60px', minHeight: '100vh', color: 'var(--white)' }}>

      {/* ─── Page Title ─── */}
      <div className="title-section" style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div className="date-label">FINANCIAL INTELLIGENCE</div>
          <h1 className="greeting">Expense Tracking & <em>Insights</em></h1>
          <div className="meta-chips">
            <span>Live Data</span>
            <span>{chain.length} Transactions</span>
            <span>Verified Ledger</span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05, translateY: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsModalOpen(true)}
          style={{
            background: 'linear-gradient(135deg, #6c7bf7, #a78bfa)',
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 8px 16px -4px rgba(108, 123, 247, 0.4)',
            marginBottom: '8px'
          }}
        >
          <Plus size={18} /> Add Expense
        </motion.button>
      </div>


      {/* ─── KPI Row ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'ALL-TIME SPENT', value: `₹${getTotalSpent().toLocaleString('en-IN')}`, sub: `${chain.length} total entries`, icon: <Wallet size={16} />, color: '#6c7bf7', spark: sparkData, up: false },
          { label: 'LARGEST TX', value: `₹${Math.max(0, ...chain.map(b => b.amount)).toLocaleString('en-IN')}`, sub: 'Single transfer', icon: <ArrowUpRight size={16} />, color: '#e5a63b', spark: [10,12,15,18,22,20,25], up: true },
          { label: 'AVG PER TX', value: `₹${chain.length ? Math.round(stats.total / chain.length).toLocaleString('en-IN') : '0'}`, sub: 'Per transaction', icon: <BarChart2 size={16} />, color: '#34c77b', spark: [20,18,22,19,24,21,23], up: true },
          { label: 'CATEGORIES', value: `${Object.keys(categoryTotals).length}`, sub: 'Spend types', icon: <Activity size={16} />, color: '#5b93e8', spark: [5,7,6,8,7,9,8], up: true },
        ].map((kpi, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{
              ...cardStyle,
              transition: `opacity 0.5s ease ${i * 0.08}s, transform 0.5s ease ${i * 0.08}s`,
              cursor: 'default'
            }}
            whileHover={{ borderColor: 'rgba(255,255,255,0.14)', translateY: -2 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <p style={{ fontSize: '10px', fontWeight: 700, color: 'var(--white3)', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>{kpi.label}</p>
              <div style={{ color: kpi.color, opacity: 0.8 }}>{kpi.icon}</div>
            </div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--white)', fontFamily: "'JetBrains Mono', monospace", marginBottom: '8px', lineHeight: 1 }}>
              {kpi.value}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <span style={{ fontSize: '11px', color: 'var(--white3)', fontWeight: 500 }}>{kpi.sub}</span>
              <Sparkline data={kpi.spark} color={kpi.color} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* ─── Charts Row ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px', marginBottom: '24px' }}>

        {/* Category Breakdown Bars */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          style={cardStyle}
        >
          <div className="card-header" style={{ marginBottom: '24px' }}>
            <h3>SPENDING BREAKDOWN</h3>
            <span className="ml-badge"><span className="pulse-dot"></span> Live</span>
          </div>
          {sortedCats.length === 0 ? (
            <p style={{ color: 'var(--white3)', fontSize: '13px' }}>No spending data yet.</p>
          ) : (
            sortedCats.slice(0, 5).map(([cat, amt], i) => (
              <SpendingBar key={cat} label={cat} amount={amt} max={maxCat} color={catColors[i % catColors.length]} />
            ))
          )}
        </motion.div>

        {/* Donut Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          style={cardStyle}
        >
          <div className="card-header" style={{ marginBottom: '24px' }}>
            <h3>CATEGORY SHARE</h3>
            <span className="month-tag">{new Date().toLocaleString('default', { month: 'long' })}</span>
          </div>
          {donutSegments.length === 0 ? (
            <p style={{ color: 'var(--white3)', fontSize: '13px' }}>No data yet.</p>
          ) : (
            <DonutChart segments={donutSegments} />
          )}
        </motion.div>
      </div>

      {/* ─── Transaction Ledger ─── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={cardStyle}
      >
        <div className="card-header" style={{ marginBottom: '20px' }}>
          <h3>LEDGER HISTORY</h3>
          <span className="month-tag">{chain.length} Entries</span>
        </div>

        {reversedChain.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 20px' }}>
            <CreditCard size={36} style={{ opacity: 0.2, marginBottom: '12px', color: 'var(--white)' }} />
            <p style={{ color: 'var(--white3)', fontSize: '13px', margin: 0 }}>No transactions in the ledger yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {reversedChain.map((block, i) => {
              const { icon, color, bg } = getIcon(block.category);
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55 + i * 0.04, duration: 0.35 }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 16px', borderRadius: '10px',
                    background: 'transparent',
                    transition: 'background 0.15s ease', cursor: 'pointer'
                  }}
                  whileHover={{ background: 'var(--bg3)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '10px',
                      background: bg, color, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', flexShrink: 0
                    }}>
                      {icon}
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--white)', marginBottom: '3px' }}>
                        {block.receiver}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--white3)', fontFamily: "'JetBrains Mono', monospace", display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>{new Date(block.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        <span style={{ opacity: 0.3 }}>·</span>
                        <span>{new Date(block.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <span style={{ opacity: 0.3 }}>·</span>
                        <span style={{ color: 'var(--white3)', fontSize: '10px', background: 'var(--bg3)', padding: '1px 6px', borderRadius: '4px', textTransform: 'uppercase' }}>{block.category || 'Transfer'}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--white)', fontFamily: "'JetBrains Mono', monospace", marginBottom: '4px' }}>
                      −₹{block.amount.toLocaleString('en-IN')}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                      <Hash size={9} color="#6c7bf7" />
                      <span style={{ fontSize: '10px', color: 'var(--white3)', fontFamily: "'JetBrains Mono', monospace" }}>
                        {block.hash.substring(0, 14)}…
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* ─── Add Expense Modal ─── */}
      <AddExpenseModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={refreshData}
      />

    </div>

  );
};

export default Expenses;