import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, Shield, Zap, Globe, Wallet,
  Play, CheckCircle, Link2, Target, BarChart2,
  Home, PieChart, CreditCard, Bitcoin, TrendingUp
} from 'lucide-react';

/* ────────────────── tiny helpers ────────────────── */

const GradientText: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ background: 'linear-gradient(90deg,#818cf8,#a78bfa,#ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
    {children}
  </span>
);

const Chip: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <span style={{ color, border: `1px solid ${color}55`, background: `${color}18`, display: 'inline-block', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99 }}>
    {label}
  </span>
);

/* ────────────────── Feature Card ────────────────── */
interface FeatureCardProps {
  iconBg: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  chips?: { color: string; label: string }[];
}

const FeatureCard: React.FC<FeatureCardProps> = ({ iconBg, icon, title, desc, chips }) => (
  <div style={{
    background: '#12151e',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 20,
    padding: '32px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    transition: 'border-color 0.3s',
  }}>
    <div style={{ width: 44, height: 44, borderRadius: 14, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {icon}
    </div>
    <div>
      <p style={{ color: '#fff', fontWeight: 800, fontSize: 18, marginBottom: 8 }}>{title}</p>
      <p style={{ color: '#6b7280', fontSize: 14, lineHeight: 1.7 }}>{desc}</p>
    </div>
    {chips && chips.length > 0 && (
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {chips.map(c => <Chip key={c.label} {...c} />)}
      </div>
    )}
  </div>
);

/* ────────────────── Stat Card ────────────────── */
const StatCard: React.FC<{ value: string; label: string }> = ({ value, label }) => (
  <div style={{
    background: '#12151e',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 20,
    padding: '32px 24px',
    textAlign: 'center',
  }}>
    <p style={{ fontWeight: 900, fontSize: 32, marginBottom: 6, background: 'linear-gradient(90deg,#60a5fa,#818cf8,#c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
      {value}
    </p>
    <p style={{ color: '#6b7280', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
      {label}
    </p>
  </div>
);

/* ────────────────── Dashboard Mockup ────────────────── */
const DashboardMockup: React.FC = () => (
  <div style={{ position: 'relative', width: '100%', maxWidth: 900, margin: '80px auto 0' }}>
    {/* glow */}
    <div style={{ position: 'absolute', inset: -24, borderRadius: 40, background: 'radial-gradient(ellipse, rgba(99,102,241,0.25) 0%, transparent 65%)', filter: 'blur(40px)', pointerEvents: 'none' }} />

    <div style={{ position: 'relative', background: '#0d1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }}>
      {/* Browser bar */}
      <div style={{ height: 40, background: '#161b22', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', padding: '0 16px', gap: 10 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: 'rgba(239,68,68,0.7)', display: 'inline-block' }} />
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: 'rgba(234,179,8,0.7)', display: 'inline-block' }} />
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: 'rgba(34,197,94,0.7)', display: 'inline-block' }} />
        </div>
        <div style={{ margin: '0 auto', background: '#0d1117', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 8, padding: '4px 16px', fontSize: 11, color: '#4b5563', display: 'flex', alignItems: 'center', gap: 6 }}>
          🔒 app.finz.io/dashboard
        </div>
      </div>

      {/* Content */}
      <div style={{ display: 'flex', height: 400 }}>
        {/* Sidebar */}
        <div style={{ width: 180, background: '#0f1219', borderRight: '1px solid rgba(255,255,255,0.05)', padding: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#6366f1,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#fff', fontSize: 12 }}>F</div>
            <span style={{ fontWeight: 900, color: '#fff', fontSize: 13, letterSpacing: 1 }}>FINZ</span>
          </div>
          <p style={{ fontSize: 9, color: '#4b5563', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', padding: '0 8px', marginBottom: 4 }}>Main</p>
          {[
            { icon: <Home size={12} />, label: 'Dashboard', active: true },
            { icon: <PieChart size={12} />, label: 'Portfolio' },
            { icon: <CreditCard size={12} />, label: 'Transactions' },
            { icon: <Bitcoin size={12} />, label: 'Crypto' },
          ].map(item => (
            <div key={item.label} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'default',
              background: item.active ? 'rgba(99,102,241,0.18)' : 'transparent',
              color: item.active ? '#818cf8' : '#6b7280',
            }}>
              {item.icon} {item.label}
            </div>
          ))}
          <p style={{ fontSize: 9, color: '#4b5563', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', padding: '0 8px', margin: '12px 0 4px' }}>Expense Tracking</p>
          {[
            { icon: <TrendingUp size={12} />, label: 'Insights' },
            { icon: <Target size={12} />, label: 'Goals' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 600, color: '#6b7280', cursor: 'default' }}>
              {item.icon} {item.label}
            </div>
          ))}
        </div>

        {/* Main */}
        <div style={{ flex: 1, padding: 24, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>Sunday, 12 April 2026</p>
              <p style={{ fontSize: 18, fontWeight: 900, color: '#fff' }}>Good morning, Arjun 👋</p>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', border: '1px solid rgba(255,255,255,0.08)', padding: '4px 12px', borderRadius: 8 }}>Apr 2026</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            {[
              { icon: '💰', label: 'Net Worth', value: '₹12,48,320', sub: '↑ 8.4% this month', up: true },
              { icon: '📅', label: 'Monthly Income', value: '₹85,000', sub: '↑ ₹5,000 vs last', up: true },
              { icon: '⚡', label: 'Wallet Balance', value: '2.48 ETH', sub: '↓ 2.1% today', up: false },
            ].map(c => (
              <div key={c.label} style={{ background: '#161b22', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 12 }}>
                <p style={{ fontSize: 9, color: '#6b7280', fontWeight: 700, marginBottom: 6 }}>{c.icon} {c.label}</p>
                <p style={{ fontSize: 15, fontWeight: 900, color: '#818cf8', marginBottom: 4 }}>{c.value}</p>
                <p style={{ fontSize: 9, fontWeight: 600, color: c.up ? '#34d399' : '#f87171' }}>{c.sub}</p>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 12, flex: 1, minHeight: 0 }}>
            <div style={{ background: '#161b22', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>Portfolio Growth</p>
                <div style={{ display: 'flex', gap: 12, fontSize: 9, color: '#6b7280' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: '#60a5fa', display: 'inline-block' }} /> Assets</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: '#a78bfa', display: 'inline-block' }} /> Crypto</span>
                </div>
              </div>
              <svg width="100%" height="100%" viewBox="0 0 260 90" preserveAspectRatio="none" style={{ flex: 1 }}>
                <path d="M0,80 C40,72 80,58 120,45 C160,32 200,16 260,5" fill="none" stroke="#60a5fa" strokeWidth="2.5" />
                <path d="M0,85 C40,78 80,70 120,60 C160,50 200,38 260,24" fill="none" stroke="#a78bfa" strokeWidth="2.5" />
              </svg>
            </div>
            <div style={{ background: '#161b22', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#fff', marginBottom: 14 }}>Recent Activity</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'SIP Investment', date: 'Today, 9:00 AM', amount: '+₹5K', up: true },
                  { label: 'ETH Purchase', date: 'Yesterday', amount: '-₹18K', up: false },
                  { label: 'Dividend', date: 'Apr 10', amount: '+₹2.1K', up: true },
                ].map(a => (
                  <div key={a.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ fontSize: 11, fontWeight: 700, color: '#e5e7eb' }}>{a.label}</p>
                      <p style={{ fontSize: 9, color: '#6b7280' }}>{a.date}</p>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 900, color: a.up ? '#34d399' : '#f87171' }}>{a.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

/* ────────────────── MAIN PAGE ────────────────── */

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features: FeatureCardProps[] = [
    {
      iconBg: 'linear-gradient(135deg,#f97316,#ec4899)',
      icon: <BarChart2 size={20} color="#fff" />,
      title: 'Expense Tracking and Insights',
      desc: 'Real-time portfolio analysis powered by machine learning. Personalized insights on spending patterns, investments, and risk exposure — updated every second.',
      chips: [
        { color: '#34d399', label: 'Live data' },
        { color: '#818cf8', label: 'AI-powered' },
        { color: '#22d3ee', label: 'Predictive' },
      ],
    },
    {
      iconBg: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
      icon: <Link2 size={20} color="#fff" />,
      title: 'Web3 Native',
      desc: 'Connect MetaMask, track DeFi positions, and manage your crypto portfolio alongside traditional investments.',
      chips: [
        { color: '#94a3b8', label: 'MetaMask' },
        { color: '#94a3b8', label: 'DeFi' },
      ],
    },
    {
      iconBg: 'linear-gradient(135deg,#0ea5e9,#2563eb)',
      icon: <Shield size={20} color="#fff" />,
      title: 'Bank-Grade Security',
      desc: '256-bit AES encryption and zero-knowledge proofs ensure your financial data stays completely yours.',
      chips: [
        { color: '#94a3b8', label: 'Encrypted' },
        { color: '#94a3b8', label: 'ZK Proofs' },
      ],
    },
    {
      iconBg: 'linear-gradient(135deg,#059669,#0d9488)',
      icon: <Globe size={20} color="#fff" />,
      title: 'Global Markets',
      desc: 'Trade stocks, ETFs, mutual funds, and crypto across 40+ global exchanges from a single dashboard.',
    },
    {
      iconBg: 'linear-gradient(135deg,#dc2626,#9333ea)',
      icon: <Target size={20} color="#fff" />,
      title: 'Smart Goals',
      desc: 'Set financial goals — retirement, home, education — and let AI auto-allocate your SIPs to hit them on time.',
    },
  ];

  const tickers = [
    { icon: <Shield size={13} />, label: 'Bank-Grade Security' },
    { icon: <Zap size={13} />, label: 'Tracking & Insights' },
    { icon: <Globe size={13} />, label: 'Web3 Ready' },
    { icon: <Wallet size={13} />, label: 'Crypto Native' },
    { icon: <Target size={13} />, label: 'Smart Goal Tracking' },
    { icon: <BarChart2 size={13} />, label: 'AI Portfolio Manager' },
  ];

  const base: React.CSSProperties = {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    background: '#0b0d14',
    color: '#fff',
    minHeight: '100vh',
    overflowX: 'hidden',
  };

  const section: React.CSSProperties = {
    maxWidth: 1100,
    margin: '0 auto',
    padding: '0 40px',
  };

  return (
    <div style={base}>

      {/* ═══ HERO ═══ */}
      <section style={{ position: 'relative', textAlign: 'center', paddingTop: 100, paddingBottom: 0, overflow: 'hidden' }}>
        {/* BG glow */}
        <div style={{ position: 'absolute', top: -100, left: '50%', transform: 'translateX(-50%)', width: 900, height: 600, background: 'radial-gradient(ellipse, rgba(79,70,229,0.28) 0%, transparent 65%)', filter: 'blur(40px)', pointerEvents: 'none' }} />

        {/* Pill */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 18px', borderRadius: 99, border: '1px solid rgba(99,102,241,0.35)', background: 'rgba(99,102,241,0.12)', marginBottom: 28, cursor: 'default', position: 'relative' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#818cf8', display: 'inline-block', animation: 'pulse 2s infinite' }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: '#a5b4fc' }}>New: AI-powered portfolio analysis is live →</span>
        </motion.div>

        {/* Eyebrow */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 28 }}>
          <span style={{ height: 1, width: 40, background: '#374151', display: 'inline-block' }} />
          <span style={{ fontSize: 10, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.4em' }}>The Future of Finance</span>
          <span style={{ height: 1, width: 40, background: '#374151', display: 'inline-block' }} />
        </div>

        {/* Headline */}
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ fontSize: 'clamp(60px, 9vw, 120px)', fontWeight: 900, lineHeight: 0.95, letterSpacing: '-0.04em', color: '#fff', margin: '0 0 8px' }}>
          Smart<br />Finance
        </motion.h1>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ fontSize: 'clamp(60px, 9vw, 120px)', fontWeight: 900, lineHeight: 0.95, letterSpacing: '-0.04em', margin: '0 0 48px', background: 'linear-gradient(90deg,#818cf8 0%,#a78bfa 45%,#ec4899 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Meets<br />Web3.
        </motion.h1>

        {/* Description */}
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} style={{ color: '#9ca3af', fontSize: 18, maxWidth: 480, margin: '0 auto 40px', lineHeight: 1.65 }}>
          The next generation of personal wealth management. Track, analyze, and grow your assets with AI-driven insights and blockchain security.
        </motion.p>

        {/* CTAs */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/signup')}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 32px', borderRadius: 99, background: 'linear-gradient(135deg,#4f46e5,#7c3aed,#ec4899)', color: '#fff', fontWeight: 800, fontSize: 14, border: 'none', cursor: 'pointer', boxShadow: '0 8px 32px rgba(99,102,241,0.4)', transition: 'transform 0.15s, opacity 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.04)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
          >
            Get Started Free <ArrowRight size={16} />
          </button>
          <button
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 32px', borderRadius: 99, background: 'rgba(255,255,255,0.05)', color: '#fff', fontWeight: 800, fontSize: 14, border: '1px solid rgba(255,255,255,0.12)', cursor: 'pointer', transition: 'background 0.2s' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
          >
            <Play size={14} style={{ fill: '#fff' }} /> Watch Demo
          </button>
        </motion.div>

        {/* Dashboard mockup */}
        <div style={section}>
          <DashboardMockup />
        </div>
      </section>



      {/* ═══ FEATURES ═══ */}
      <section style={{ padding: '100px 40px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 72 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 16px', borderRadius: 99, border: '1px solid rgba(99,102,241,0.3)', background: 'rgba(99,102,241,0.1)', color: '#818cf8', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 24 }}>
              ⚡ Core Features
            </span>
            <h2 style={{ fontSize: 'clamp(36px, 5vw, 72px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: 20 }}>
              Everything you need to<br />
              <GradientText>manage your wealth</GradientText>
            </h2>
            <p style={{ color: '#6b7280', fontSize: 17, maxWidth: 480, margin: '0 auto', lineHeight: 1.65 }}>
              One unified platform for traditional finance and Web3 — no juggling between apps.
            </p>
          </div>

          {/* Top 2 big cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            {features.slice(0, 2).map(f => <FeatureCard key={f.title} {...f} />)}
          </div>
          {/* Bottom 3 cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
            {features.slice(2).map(f => <FeatureCard key={f.title} {...f} />)}
          </div>
        </div>
      </section>

      {/* ═══ BOTTOM CTA ═══ */}
      <section style={{ padding: '0 40px 100px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative', background: '#12151e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 32, padding: '80px 60px', textAlign: 'center', overflow: 'hidden' }}>
          {/* top accent line */}
          <div style={{ position: 'absolute', top: 0, left: 60, right: 60, height: 1, background: 'linear-gradient(90deg, transparent, #818cf8 50%, transparent)' }} />

          <h2 style={{ fontSize: 'clamp(36px, 5vw, 68px)', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 20 }}>
            Start your financial<br />revolution today
          </h2>
          <p style={{ color: '#6b7280', fontSize: 17, maxWidth: 420, margin: '0 auto 40px', lineHeight: 1.65 }}>
            Join 180,000+ users already managing ₹2.4B+ in assets with Finz. Free forever for the basics.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 28 }}>
            <button
              onClick={() => navigate('/signup')}
              style={{ padding: '14px 36px', borderRadius: 99, background: 'linear-gradient(135deg,#4f46e5,#7c3aed,#ec4899)', color: '#fff', fontWeight: 800, fontSize: 14, border: 'none', cursor: 'pointer', boxShadow: '0 8px 32px rgba(99,102,241,0.35)', transition: 'transform 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.04)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
            >
              Create Free Account →
            </button>
            <button
              onClick={() => navigate('/login')}
              style={{ padding: '14px 36px', borderRadius: 99, background: 'rgba(255,255,255,0.05)', color: '#fff', fontWeight: 800, fontSize: 14, border: '1px solid rgba(255,255,255,0.12)', cursor: 'pointer', transition: 'background 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
            >
              Talk to Sales
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, flexWrap: 'wrap' }}>
            {['No credit card required', 'Free forever plan', 'Cancel anytime'].map(item => (
              <span key={item} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#6b7280', fontWeight: 600 }}>
                <CheckCircle size={13} color="#22c55e" /> {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '64px 40px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', justifyContent: 'space-between', gap: 60, flexWrap: 'wrap' }}>
          {/* Brand */}
          <div style={{ maxWidth: 260 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg,#6366f1,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#fff', fontSize: 18 }}>F</div>
              <span style={{ fontWeight: 900, fontSize: 22, letterSpacing: -1 }}>FINZ</span>
            </div>
            <p style={{ color: '#6b7280', fontSize: 14, lineHeight: 1.7 }}>
              Smart finance meets Web3. The next generation of personal wealth management, built for everyone.
            </p>
          </div>

          {/* Links */}
          <div style={{ display: 'flex', gap: 80 }}>
            {[
              { heading: 'Product', links: ['Features', 'Pricing', 'Changelog', 'Roadmap'] },
              { heading: 'Company', links: ['About Us', 'Blog', 'Careers', 'Press Kit'] },
              { heading: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'SEBI Disclosure'] },
            ].map(({ heading, links }) => (
              <div key={heading}>
                <p style={{ fontSize: 11, fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.14em', marginBottom: 20 }}>{heading}</p>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {links.map(link => (
                    <li key={link} style={{ fontSize: 14, color: '#6b7280', cursor: 'pointer', transition: 'color 0.2s' }}
                      onMouseEnter={e => ((e.target as HTMLElement).style.color = '#fff')}
                      onMouseLeave={e => ((e.target as HTMLElement).style.color = '#6b7280')}
                    >{link}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div style={{ maxWidth: 1100, margin: '48px auto 0', paddingTop: 32, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#4b5563' }}>
          <span>© {new Date().getFullYear()} Finz. All rights reserved.</span>
          <span>Built for the future of finance.</span>
        </div>
      </footer>

      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`}</style>
    </div>
  );
};

export default LandingPage;
