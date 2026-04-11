import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/dashboard.css';
import { getBalance, getChain, getWeeklyStats, getCategoryDistribution, getDailySpending, getMonthlyTrend, getFinanceScore } from '../services/transactionService';

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [balance, setBalance] = useState(0);
  const [weeklyStats, setWeeklyStats] = useState({ total: 0, percent: 0, count: 0 });
  const [categoryData, setCategoryData] = useState<{label: string, value: number, color: string}[]>([]);
  const [dailySpending, setDailySpending] = useState<{daily: number[], labels: string[]}>({ daily: [], labels: [] });
  const [monthlyTrend, setMonthlyTrend] = useState<any[]>([]);
  
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
    setBalance(getBalance());
    setWeeklyStats(getWeeklyStats());
    
    // Category mapping for colors
    const catColors: Record<string, string> = {
      'Food 🍔': '#f0564a',
      'Travel 🚕': '#34c77b',
      'Shopping 🛍️': '#e5a63b',
      'Personal 💸': '#8b7cf6',
      'Other': '#5b93e8'
    };
    
    const dist = getCategoryDistribution();
    setCategoryData(dist.map(d => ({
      label: d.label,
      value: d.value / 1000, // Show in 'k' for the 3D pie chart
      color: catColors[d.label] || '#6c7bf7'
    })));
    
    setDailySpending(getDailySpending());
    setMonthlyTrend(getMonthlyTrend());
  }, []);

  return (
    <div className={`dashboard ${mounted ? 'mounted' : ''}`}>
      {/* Background */}
      <div className="bg-container">
        <div className="grid-overlay"></div>
      </div>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-inner">
          <div className="sidebar-logo">
            <div className="logo-icon">
              <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
                <rect width="26" height="26" rx="7" fill="#6c7bf7" />
                <path d="M7 9h12M7 13h8M7 17h10" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div className="logo-text">FINZ</div>
          </div>

          <div className="profile-card">
            <h3>Ambitious<br />Spender</h3>
            <div className="score-container">
              <svg viewBox="0 0 100 100" className="score-ring">
                <circle cx="50" cy="50" r="44" className="score-bg" />
                <circle cx="50" cy="50" r="44" className="score-progress" style={{ strokeDasharray: `${(getFinanceScore()/100) * 276.32}px 276.32px` }} />
              </svg>
              <div className="score-center">
                <div className="score-value">{getFinanceScore()}</div>
                <div className="score-label">/100</div>
              </div>
            </div>
            <p className="score-text">Finance score</p>
            <p className="score-change">Based on balance</p>
          </div>

          <nav className="sidebar-nav">
            <div className="nav-group">
              <p className="nav-group-label">OVERVIEW</p>
              <ul>
                <li className="nav-item active"><span className="nav-dot"></span> Home</li>
                <li className="nav-item" onClick={() => navigate('/expenses')} style={{ cursor: 'pointer' }}><span className="nav-dot"></span> Analytics</li>
                <li className="nav-item" onClick={() => navigate('/goals')} style={{ cursor: 'pointer' }}><span className="nav-dot"></span> Goals</li>
                <li className="nav-item" onClick={() => navigate('/achievements')} style={{ cursor: 'pointer' }}><span className="nav-dot"></span> Achievements</li>
              </ul>
            </div>
            <div className="nav-group">
              <p className="nav-group-label">FINANCE</p>
              <ul>
                <li className="nav-item" onClick={() => navigate('/pay')} style={{ cursor: 'pointer' }}><span className="nav-dot"></span> Transfer <span className="nav-badge">Fast Pay</span></li>
                <li className="nav-item"><span className="nav-dot"></span> Investing <span className="nav-badge green">+9%</span></li>
                <li className="nav-item"><span className="nav-dot"></span> Budget</li>
              </ul>
            </div>
            <div className="nav-group">
              <p className="nav-group-label">AI TOOLS</p>
              <ul>
                <li className="nav-item"><span className="nav-dot"></span> AI Twin</li>
                <li className="nav-item"><span className="nav-dot"></span> Predictions</li>
                <li className="nav-item"><span className="nav-dot"></span> Nudges</li>
              </ul>
            </div>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-wrapper">
        <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} style={{ position: 'absolute', top: 12, left: 24, zIndex: 100, background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}>
          <svg width="24" height="24" viewBox="0 0 18 14" fill="none">
            <path d="M1 1h16M1 7h12M1 13h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>

        <div className="scroll-container">
          {/* Title */}
          <div className="title-section">
            <div className="date-label">{new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}</div>
            <h1 className="greeting">Good {getGreeting()}, <em>Arjun</em>.</h1>
            <div className="meta-chips">
              <span>Q{Math.ceil((new Date().getMonth() + 1) / 3)}</span>
              <span>Week {getWeekOfYear()}</span>
              <span>FY{new Date().getFullYear()}</span>
            </div>
          </div>

          {/* Alerts */}
          <div className="alerts-container">
            <div className="alert alert-insight">
              <div className="alert-indicator insight"></div>
              <div className="alert-body">
                <p className="alert-title">AI TWIN INSIGHT</p>
                <p className="alert-text">You&apos;ve spent <strong>₹{weeklyStats.total.toLocaleString()}</strong> this week. {weeklyStats.percent > 0 ? `Your food spending is ${weeklyStats.percent}% of your weekly total.` : "Start tracking to see patterns."}</p>
              </div>
            </div>
            <div className="alert alert-warning">
              <div className="alert-indicator warning"></div>
              <div className="alert-body">
                <div>
                  <p className="alert-title warning-title">Cash flow alert — 9 days ahead</p>
                  <p className="alert-text">ML model predicts your balance may drop below ₹2,000 by April 17 based on recurring patterns.</p>
                </div>
                <button className="alert-btn">View plan <span>→</span></button>
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="kpi-row">
            <KpiCard title="TOTAL BALANCE" value={`₹${balance.toLocaleString()}`} stat="+6.2% this month" isPositive={true} sparkData={[15, 20, 18, 25, 30, 28, 35]} color="#34c77b" delay={0} />
            <KpiCard title="WEEKLY SPEND" value={`₹${weeklyStats.total.toLocaleString()}`} stat={`${weeklyStats.count} transactions`} isPositive={false} sparkData={dailySpending.daily} color="#f0564a" delay={1} />
            <KpiCard title="INVESTED" value="₹9,800" stat="+9.1% returns" isPositive={true} sparkData={[20, 18, 22, 25, 28, 32, 35]} color="#34c77b" delay={2} />
            <KpiCard title="LENT OUT" value="₹3,200" stat="2 pending" isPositive={false} sparkData={[10, 12, 11, 13, 12, 11, 10]} color="#e5a63b" delay={3} />
          </div>

          {/* Balance + Pie side by side */}
          <div className="large-grid">
            <div className="dash-card dash-card-large" style={{ gridColumn: 'span 1' }}>
              <div className="card-header">
                <h3>BALANCE ANALYSIS &amp; AI FORECAST</h3>
                <span className="ml-badge">
                  <span className="pulse-dot"></span>
                  Live AI
                </span>
              </div>
              <div className="card-content">
                <BalanceGauge totalBalance={80000} spent={80000 - balance} />
              </div>
            </div>

            <div className="dash-card dash-card-large">
              <div className="card-header">
                <h3>SPENDING BREAKDOWN</h3>
                <span className="month-tag">{new Date().toLocaleString('default', { month: 'long' })}</span>
              </div>
              <div className="card-content vibe-content">
                <Pie3DChart initialData={categoryData} />
              </div>
            </div>
          </div>

          {/* 6-Month Spending Trend */}
          <div className="dash-card" style={{ marginBottom: '14px' }}>
            <div className="card-header">
              <h3>6-MONTH SPENDING TREND</h3>
              <span className="ml-badge">
                <span className="pulse-dot"></span>
                AI Predictions
              </span>
            </div>
            <div className="card-content">
              <SpendingTrendChart data={monthlyTrend} />
            </div>
          </div>

          {/* Bottom Grid */}
          <div className="bottom-grid">
            <div className="dash-card">
              <div className="card-header">
                <h3>DAILY SPEND TREND</h3>
                <span className="ml-badge">This Week</span>
              </div>
              <div className="card-content">
                <BarChart data={dailySpending.daily} labels={dailySpending.labels} />
              </div>
            </div>

            <div className="dash-card">
              <div className="card-header">
                <h3>PEER LENDING</h3>
              </div>
              <div className="card-content">
                <div className="item-row">
                  <div className="peer-info">
                    <div className="peer-avatar">R</div>
                    <div>
                      <span className="peer-name">Rishi</span>
                      <span className="peer-date">Due Apr 15</span>
                    </div>
                  </div>
                  <span className="peer-amount">₹12.5k</span>
                </div>
                <div className="item-row">
                  <div className="peer-info">
                    <div className="peer-avatar" style={{ background: 'rgba(139, 124, 246, 0.1)', color: '#8b7cf6' }}>S</div>
                    <div>
                      <span className="peer-name">Shreya</span>
                      <span className="peer-date">Due Apr 22</span>
                    </div>
                  </div>
                  <span className="peer-amount">₹8.2k</span>
                </div>
              </div>
            </div>

            <div className="dash-card">
              <div className="card-header">
                <h3>ACTIVE COVERS</h3>
              </div>
              <div className="card-content">
                <div className="item-row">
                  <div className="cover-info">
                    <div className="cover-icon health">+</div>
                    <span>Health Cover</span>
                  </div>
                  <span className="status-badge">Active</span>
                </div>
                <div className="item-row">
                  <div className="cover-info">
                    <div className="cover-icon auto">⊙</div>
                    <span>Auto Insurance</span>
                  </div>
                  <span className="status-badge">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Helpers ─── */
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function getWeekOfYear() {
  const d = new Date();
  const start = new Date(d.getFullYear(), 0, 1);
  return Math.ceil(((d.getTime() - start.getTime()) / 86400000 + start.getDay() + 1) / 7);
}

/* ─── KPI Card ─── */
function KpiCard({ title, value, stat, isPositive, sparkData, color, delay }: any) {
  const generateSparkline = (data: number[]) => {
    if (!data.length) return { line: '', area: '' };
    const minVal = Math.min(...data);
    const maxVal = Math.max(...data);
    const range = maxVal - minVal || 1;
    const width = 200;
    const height = 44;
    const padding = 4;
    const pointSpacing = (width - padding * 2) / (data.length - 1 || 1);
    const points = data.map((val: number, i: number) => ({
      x: padding + i * pointSpacing,
      y: height - padding - ((val - minVal) / range) * (height - padding * 2),
    }));
    const line = points.map((p: {x:number,y:number}, i: number) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    return { line, area: `${line} L ${width - padding} ${height} L ${padding} ${height} Z` };
  };

  const paths = generateSparkline(sparkData);

  return (
    <div className="kpi-card" style={{ animationDelay: `${delay * 0.06}s` }}>
      <p className="kpi-label">{title}</p>
      <div className="kpi-value">{value}</div>
      <p className={`kpi-stat ${isPositive ? 'positive' : 'negative'}`}>
        <span className="stat-arrow">{isPositive ? '↑' : '↓'}</span> {stat}
      </p>
      <svg className="kpi-chart" viewBox="0 0 200 44" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`spark-${title}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={paths.area} fill={`url(#spark-${title})`} />
        <path d={paths.line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/* ─── Balance Gauge ─── */
function BalanceGauge({ totalBalance, spent }: { totalBalance: number, spent: number }) {
  const total = totalBalance || 80000;
  const spentThisMonth = spent;
  const predictedNextMonth = spent * 1.05;
  const remaining = total - spentThisMonth;
  const predictedRemaining = total - predictedNextMonth;
  const savings = 9800; // Hardcoded for now
  const spentPercent = (spentThisMonth / total) * 100;
  const remainingPercent = 100 - spentPercent;
  const ringRadius = 68;
  const ringCx = 90;
  const ringCy = 90;
  const circumference = 2 * Math.PI * ringRadius;
  const spentDash = (spentPercent / 100) * circumference;
  const remainingDash = circumference - spentDash;

  return (
    <div className="balance-section">
      <div className="balance-ring-wrapper">
        <svg viewBox="0 0 180 180" className="balance-ring-svg">
          <defs>
            <linearGradient id="ring-spent" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f0564a" />
              <stop offset="100%" stopColor="#e5a63b" />
            </linearGradient>
            <linearGradient id="ring-remaining" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#34c77b" />
              <stop offset="100%" stopColor="#5b93e8" />
            </linearGradient>
          </defs>
          <circle cx={ringCx} cy={ringCy} r={ringRadius} fill="none" stroke="#1c2130" strokeWidth="10" />
          <circle cx={ringCx} cy={ringCy} r={ringRadius} fill="none" stroke="url(#ring-remaining)" strokeWidth="10"
            strokeDasharray={`${remainingDash} ${circumference}`} strokeDashoffset={0}
            strokeLinecap="round" transform={`rotate(-90 ${ringCx} ${ringCy})`} opacity="0.5" />
          <circle cx={ringCx} cy={ringCy} r={ringRadius} fill="none" stroke="url(#ring-spent)" strokeWidth="10"
            strokeDasharray={`${spentDash} ${circumference}`} strokeDashoffset={-remainingDash}
            strokeLinecap="round" transform={`rotate(-90 ${ringCx} ${ringCy})`} />
        </svg>
        <div className="balance-ring-center">
          <div className="balance-ring-amount">₹{remaining.toLocaleString()}</div>
          <div className="balance-ring-label">remaining</div>
          <div className="balance-ring-sub">of ₹{total.toLocaleString()}</div>
        </div>
      </div>
      <div className="balance-metrics">
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-dot red-dot"></div>
            <div className="metric-info">
              <span className="metric-label">Spent</span>
              <span className="metric-amount">₹{spentThisMonth.toLocaleString()}</span>
            </div>
            <span className="metric-percent">{spentPercent.toFixed(0)}%</span>
          </div>
          <div className="metric-card">
            <div className="metric-dot green-dot"></div>
            <div className="metric-info">
              <span className="metric-label">Remaining</span>
              <span className="metric-amount">₹{remaining.toLocaleString()}</span>
            </div>
            <span className="metric-percent">{remainingPercent.toFixed(0)}%</span>
          </div>
          <div className="metric-card">
            <div className="metric-dot blue-dot"></div>
            <div className="metric-info">
              <span className="metric-label">Savings</span>
              <span className="metric-amount">₹{savings.toLocaleString()}</span>
            </div>
            <span className="metric-percent">12%</span>
          </div>
        </div>
        <div className="balance-divider"></div>
        <div className="forecast-section">
          <div className="forecast-header">
            <span className="forecast-title">AI Forecast — Next Month</span>
            <span className="forecast-confidence">94% confidence</span>
          </div>
          <div className="forecast-grid">
            <div className="forecast-item">
              <span className="forecast-item-label">Predicted Spend</span>
              <span className="forecast-item-value warn">₹{predictedNextMonth.toLocaleString()}</span>
            </div>
            <div className="forecast-item">
              <span className="forecast-item-label">Est. Remaining</span>
              <span className="forecast-item-value good">₹{predictedRemaining.toLocaleString()}</span>
            </div>
            <div className="forecast-item">
              <span className="forecast-item-label">Trend</span>
              <span className="forecast-item-value warn">↑ +5.0%</span>
            </div>
          </div>
          <div className="forecast-bar-track">
            <div className="forecast-bar-fill" style={{ width: `${(spentThisMonth / total) * 100}%` }}></div>
            <div className="forecast-bar-marker" style={{ left: `${(predictedNextMonth / total) * 100}%` }}></div>
          </div>
          <div className="forecast-bar-labels">
            <span>₹0</span>
            <span className="forecast-bar-label-current">Current</span>
            <span className="forecast-bar-label-predicted">Predicted</span>
            <span>₹{total.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── 3D Pie Chart ─── */
function Pie3DChart({ initialData }: { initialData: any[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const data = initialData.length > 0 ? initialData : [
    { label: 'No Data', value: 1, color: '#333' }
  ];
  
  const total = data.reduce((a, b) => a + b.value, 0);
  const cx = 130;
  const cy = 120;
  const rx = 90;
  const ry = 62;
  const depth = 18;
  
  let currentAngle = -Math.PI / 2;
  const slices = data.map((item, i) => {
    const sliceAngle = (item.value / total) * 2 * Math.PI;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;
    const midAngle = startAngle + sliceAngle / 2;
    const percentage = ((item.value / total) * 100).toFixed(1);
    
    const x1 = cx + rx * Math.cos(startAngle);
    const y1 = cy + ry * Math.sin(startAngle);
    const x2 = cx + rx * Math.cos(endAngle);
    const y2 = cy + ry * Math.sin(endAngle);
    const largeArc = sliceAngle > Math.PI ? 1 : 0;
    const topPath = `M ${cx} ${cy} L ${x1} ${y1} A ${rx} ${ry} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    const sidePath = `M ${x1} ${y1} A ${rx} ${ry} 0 ${largeArc} 1 ${x2} ${y2} L ${x2} ${y2 + depth} A ${rx} ${ry} 0 ${largeArc} 0 ${x1} ${y1 + depth} Z`;
    const offsetX = hoveredIndex === i ? Math.cos(midAngle) * 8 : 0;
    const offsetY = hoveredIndex === i ? Math.sin(midAngle) * 5 : 0;
    
    currentAngle = endAngle;
    return { ...item, topPath, sidePath, startAngle, endAngle, midAngle, percentage, offsetX, offsetY, x1, y1, x2, y2 };
  });

  return (
    <div className="pie3d-container">
      <div className="pie3d-chart">
        <svg viewBox="0 0 260 270" className="pie3d-svg">
          <defs>
            {data.map((item, i) => (
              <linearGradient key={`sg-${i}`} id={`sg-${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={item.color} stopOpacity="0.5" />
                <stop offset="100%" stopColor={item.color} stopOpacity="0.12" />
              </linearGradient>
            ))}
          </defs>
          
          <ellipse cx={cx} cy={cy + depth + 14} rx={rx + 4} ry={ry + 2} fill="rgba(0,0,0,0.12)" />
          
          {slices.map((slice, i) => {
            const startY = cy + ry * Math.sin(slice.startAngle);
            const endY = cy + ry * Math.sin(slice.endAngle);
            const showSide = startY > cy || endY > cy || (slice.endAngle - slice.startAngle > Math.PI);
            if (!showSide) return null;
            return (
              <g key={`side-${i}`} style={{ transform: `translate(${slice.offsetX}px, ${slice.offsetY}px)`, transition: 'transform 0.25s ease' }}>
                <path d={slice.sidePath} fill={`url(#sg-${i})`} />
              </g>
            );
          })}
          
          {slices.map((slice, i) => (
            <g 
              key={`top-${i}`} 
              style={{ 
                cursor: 'pointer', 
                opacity: hoveredIndex === null || hoveredIndex === i ? 1 : 0.5, 
                transform: `translate(${slice.offsetX}px, ${slice.offsetY}px)`,
                transition: 'all 0.25s ease' 
              }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <path d={slice.topPath} fill={slice.color} stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
            </g>
          ))}
          
          <ellipse cx={cx} cy={cy} rx="32" ry="22" fill="#161a23" />
          <ellipse cx={cx} cy={cy} rx="32" ry="22" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          
          <text x={cx} y={cy - 2} textAnchor="middle" fontSize="16" fontWeight="700" fill="#e8e9ed" fontFamily="'JetBrains Mono', 'Courier New', monospace">
            ₹{total.toFixed(0)}k
          </text>
          <text x={cx} y={cy + 12} textAnchor="middle" fontSize="10" fill="#6e7180">
            total
          </text>
        </svg>
      </div>
      
      <div className="pie3d-legend">
        {slices.map((slice, i) => (
          <div 
            key={i} 
            className={`legend-item ${hoveredIndex === i ? 'active' : ''}`}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <div className="legend-color" style={{ backgroundColor: slice.color }}></div>
            <div className="legend-text">
              <span className="legend-label">{slice.label}</span>
              <span className="legend-value">₹{slice.value.toFixed(1)}k · {slice.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Spending Trend Chart ─── */
function SpendingTrendChart({ data: chartData }: { data: any[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
  if (!chartData || chartData.length === 0) return null;
  
  const actualData = chartData.filter(d => d.category === 'actual');
  const predictedData = chartData.filter(d => d.category === 'predicted');
  const bridgeData = [chartData[actualData.length - 1], ...predictedData];
  
  const maxSpending = Math.max(...chartData.map(d => d.spending)) * 1.05;
  const minSpending = Math.min(...chartData.map(d => d.spending)) * 0.85;
  const spendRange = maxSpending - minSpending;
  
  const width = 750;
  const height = 300;
  const padding = 60;
  const rightPad = 30;
  const topPad = 30;
  const pointSpacing = (width - padding - rightPad) / (chartData.length - 1);
  
  const getY = (spending: number) => height - padding - ((spending - minSpending) / spendRange) * (height - padding - topPad);
  const getX = (i: number) => padding + i * pointSpacing;
  
  const actualPoints = actualData.map((d, i) => ({ x: getX(i), y: getY(d.spending), data: d }));
  const actualPath = actualPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const actualAreaPath = `${actualPath} L ${actualPoints[actualPoints.length - 1].x} ${height - padding} L ${actualPoints[0].x} ${height - padding} Z`;
  
  const predPoints = bridgeData.map((d, i) => ({ x: getX(actualData.length - 1 + i), y: getY(d.spending), data: d }));
  const predPath = predPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const predAreaPath = `${predPath} L ${predPoints[predPoints.length - 1].x} ${height - padding} L ${predPoints[0].x} ${height - padding} Z`;
  
  return (
    <div>
      <svg className="trend-chart-svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="actual-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0564a" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#f0564a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="pred-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6c7bf7" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#6c7bf7" stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {[0, 1, 2, 3, 4].map((i) => {
          const y = height - padding - (i * (height - padding - topPad)) / 4;
          const value = minSpending + (i * spendRange) / 4;
          return (
            <g key={`grid-${i}`}>
              <line x1={padding} y1={y} x2={width - rightPad} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              <text x={padding - 8} y={y + 4} textAnchor="end" fill="#6e7180" fontSize="11" fontFamily="'JetBrains Mono', 'Courier New', monospace">
                ₹{(value / 1000).toFixed(1)}k
              </text>
            </g>
          );
        })}
        
        <rect x={getX(actualData.length - 0.5)} y={topPad - 5} width={width - rightPad - getX(actualData.length - 0.5)} height={height - padding - topPad + 10} fill="rgba(108,123,247,0.03)" rx="6" />
        <text x={getX(actualData.length + 0.5)} y={topPad + 12} fontSize="9" fill="rgba(108,123,247,0.5)" fontWeight="600" letterSpacing="0.06em">AI FORECAST</text>
        
        <path d={actualAreaPath} fill="url(#actual-area)" />
        <path d={predAreaPath} fill="url(#pred-area)" />
        
        <path d={actualPath} stroke="#f0564a" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={predPath} stroke="#6c7bf7" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeDasharray="8,5" opacity="0.7" />
        
        {hoveredIndex !== null && (
          <line x1={getX(hoveredIndex)} y1={topPad} x2={getX(hoveredIndex)} y2={height - padding} stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="4,4" />
        )}
        
        {actualData.map((d, i) => (
          <g key={`pt-${i}`} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)} style={{ cursor: 'pointer' }}>
            <circle cx={getX(i)} cy={getY(d.spending)} r="14" fill="transparent" />
            <circle cx={getX(i)} cy={getY(d.spending)} r={hoveredIndex === i ? 6 : 4} fill="#161a23" stroke="#f0564a" strokeWidth="2.5" style={{ transition: 'r 0.15s' }} />
          </g>
        ))}
        
        {predictedData.map((d, i) => {
          const idx = actualData.length + i;
          return (
            <g key={`pred-${i}`} onMouseEnter={() => setHoveredIndex(idx)} onMouseLeave={() => setHoveredIndex(null)} style={{ cursor: 'pointer' }}>
              <circle cx={getX(idx)} cy={getY(d.spending)} r="14" fill="transparent" />
              <circle cx={getX(idx)} cy={getY(d.spending)} r={hoveredIndex === idx ? 6 : 4} fill="#161a23" stroke="#6c7bf7" strokeWidth="2.5" strokeDasharray="4,2" style={{ transition: 'r 0.15s' }} />
            </g>
          );
        })}
        
        {chartData.map((d, i) => (
          <text key={`m-${i}`} x={getX(i)} y={height - 20} textAnchor="middle" fill={d.category === 'predicted' ? '#6c7bf7' : '#6e7180'} fontSize="12" fontWeight="500">
            {d.month}
          </text>
        ))}
      </svg>
      
      {hoveredIndex !== null && (
        <div className="trend-tooltip">
          <div className="tooltip-item">
            <span className="tooltip-label">Month</span>
            <span className="tooltip-value">{chartData[hoveredIndex].month}</span>
          </div>
          <div className="tooltip-item">
            <span className="tooltip-label">{chartData[hoveredIndex].category === 'predicted' ? 'Predicted' : 'Actual'} Spend</span>
            <span className="tooltip-value" style={{ color: chartData[hoveredIndex].category === 'predicted' ? '#6c7bf7' : '#f0564a' }}>
              ₹{chartData[hoveredIndex].spending.toLocaleString()}
            </span>
          </div>
          {chartData[hoveredIndex].category === 'predicted' && (
            <div className="tooltip-item">
              <span className="tooltip-label">Confidence</span>
              <span className="tooltip-value" style={{ color: '#34c77b' }}>
                {hoveredIndex === 5 ? '94%' : hoveredIndex === 6 ? '87%' : '79%'}
              </span>
            </div>
          )}
        </div>
      )}
      
      <div className="trend-stats">
        <div className="trend-stat-card">
          <div className="trend-stat-indicator red"></div>
          <div>
            <div className="trend-stat-label">Avg Spending</div>
            <div className="trend-stat-value" style={{ color: '#f0564a' }}>₹{Math.round(actualData.reduce((s, d) => s + d.spending, 0) / actualData.length).toLocaleString()}</div>
          </div>
        </div>
        <div className="trend-stat-card">
          <div className="trend-stat-indicator yellow"></div>
          <div>
            <div className="trend-stat-label">Last Month</div>
            <div className="trend-stat-value" style={{ color: '#e5a63b' }}>₹{actualData[actualData.length-1].spending.toLocaleString()}</div>
          </div>
        </div>
        <div className="trend-stat-card">
          <div className="trend-stat-indicator purple"></div>
          <div>
            <div className="trend-stat-label">AI Predicted</div>
            <div className="trend-stat-value" style={{ color: '#6c7bf7' }}>₹{predictedData[0].spending.toLocaleString()}</div>
          </div>
        </div>
      </div>
      
      <div className="trend-legend">
        <div className="trend-legend-item">
          <div className="legend-line red"></div>
          <span>Actual Spending</span>
        </div>
        <div className="trend-legend-item">
          <div className="legend-line purple dashed"></div>
          <span>AI Predicted</span>
        </div>
        <div className="trend-legend-item">
          <div className="legend-zone"></div>
          <span>Forecast Zone</span>
        </div>
      </div>
    </div>
  );
}

/* ─── Bar Chart ─── */
function BarChart({ data, labels }: { data: number[], labels: string[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
  if (!data || data.length === 0) return null;
  const maxVal = Math.max(...data, 100);
  
  const width = 600;
  const height = 200;
  const padding = 40;
  const barSpacing = (width - padding * 2) / data.length;
  const barWidth = barSpacing * 0.55;

  return (
    <svg className="bar-chart-svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="bar-default" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5b93e8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#5b93e8" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="bar-high" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0564a" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#f0564a" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      {data.map((val, i) => {
        const barHeight = (val / maxVal) * (height - padding * 2);
        const x = padding + i * barSpacing + (barSpacing - barWidth) / 2;
        const y = height - padding - barHeight;
        const isHovered = hoveredIndex === i;
        const isHigh = val >= 3000;
        return (
          <g key={i} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)} style={{ cursor: 'pointer' }}>
            <rect x={x} y={y} width={barWidth} height={barHeight} fill={isHigh ? 'url(#bar-high)' : 'url(#bar-default)'} rx="5" opacity={isHovered ? 1 : 0.7} style={{ transition: 'opacity 0.15s' }} />
            <text x={x + barWidth / 2} y={y - 8} textAnchor="middle" fill={isHovered ? '#e8e9ed' : 'transparent'} fontSize="11" fontWeight="600" fontFamily="'JetBrains Mono', 'Courier New', monospace" style={{ transition: 'fill 0.15s' }}>
              ₹{(val / 1000).toFixed(1)}k
            </text>
            <text x={x + barWidth / 2} y={height - 16} textAnchor="middle" fill={isHovered ? '#e8e9ed' : '#6e7180'} fontSize="11" fontWeight="500" style={{ transition: 'fill 0.15s' }}>
              {labels[i]}
            </text>
          </g>
        );
      })}
      <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
    </svg>
  );
}
