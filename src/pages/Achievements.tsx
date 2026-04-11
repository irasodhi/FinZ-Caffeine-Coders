import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/dashboard.css';
import '../styles/achievements.css';
import { DUMMY_ACHIEVEMENTS_DATA, CATEGORY_LABELS, Badge } from '../lib/achievements';
import { getFinanceScore } from '../services/transactionService';

/* ─────── Helper: Sparkline SVG ─────── */
function Sparkline({ data, color }: { data: number[]; color: string }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
  const w = 100, h = 28;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(' ');
  const area = `0,${h} ${points} ${w},${h}`;
  const safeColor = color.replace('#','');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`sf-${safeColor}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.15" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#sf-${safeColor})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
    </svg>
  );
}

/* ─────── Helper: Score Ring SVG ─────── */
function ScoreRing({ value, color }: { value: number; color: string }) {
  const r = 22, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 52 52">
      <circle cx="26" cy="26" r={r} className="track" />
      <circle cx="26" cy="26" r={r} className="progress"
        stroke={color}
        strokeDasharray={`${(value / 100) * c} ${c}`}
      />
    </svg>
  );
}

/* ─────── Achievement Card ─────── */
function AchievementCard({ badge }: { badge: Badge }) {
  const accentMap: Record<string, string> = {
    saver: '#34c77b', investor: '#5b93e8', spender: '#8b7cf6', streak: '#e5a63b', balance: '#5eead4',
  };
  const accent = accentMap[badge.category] || '#6c7bf7';

  return (
    <div className={`ach-card ${!badge.unlocked ? 'locked' : ''}`}>
      {/* Image */}
      <div className="ach-card-image" style={{ background: `linear-gradient(135deg, ${accent}22, #1c2130)` }}>
        <div style={{ 
          width: '100%', 
          height: '100%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          fontSize: '48px'
        }}>
          {badge.icon}
        </div>
        <div className="ach-card-image-fade" />
        <div className="ach-card-labels">
          <span className="ach-card-cat">{CATEGORY_LABELS[badge.category].label}</span>
          <span className="ach-card-tier">{badge.tier}</span>
        </div>
        {!badge.unlocked && (
          <div className="ach-card-lock">
            <div className="ach-card-lock-icon">
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="ach-card-body">
        <div className="ach-card-title-row">
          <div className="ach-card-icon">{badge.icon}</div>
          <div>
            <div className="ach-card-title">{badge.title}</div>
            <div className="ach-card-desc">{badge.description}</div>
          </div>
        </div>

        <div className="ach-card-data">
          <div>
            <div className="ach-card-stat-label">{badge.statLabel}</div>
            <div className="ach-card-stat-value">{badge.statValue}</div>
          </div>
          <div className="ach-card-spark">
            <Sparkline data={badge.graphData} color={accent} />
          </div>
        </div>

        <div className="ach-card-status">
          {badge.unlocked ? (
            <>
              <div className="ach-card-unlocked"><span className="dot" /> Unlocked</div>
              {badge.unlockedDate && (
                <span className="ach-card-date">
                  {new Date(badge.unlockedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              )}
            </>
          ) : (
            <div className="ach-card-progress">
              <div className="ach-progress-track">
                <div className="ach-progress-fill" style={{ width: `${badge.progress}%` }} />
              </div>
              <span className="ach-progress-label">{badge.progress}%</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════════
   MAIN PAGE
   ═════════════════════════════════════════════════ */
type FilterKey = 'all' | Badge['category'];

export default function AchievementsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState<FilterKey>('all');
  const navigate = useNavigate();

  React.useEffect(() => setMounted(true), []);

  const data = DUMMY_ACHIEVEMENTS_DATA;
  const unlockedCount = data.badges.filter(b => b.unlocked).length;
  const totalCount = data.badges.length;

  const filtered = data.badges.filter(b => filter === 'all' || b.category === filter);

  const recentlyUnlocked = data.badges
    .filter(b => b.unlocked && b.unlockedDate)
    .sort((a, b) => new Date(b.unlockedDate!).getTime() - new Date(a.unlockedDate!).getTime())
    .slice(0, 4);

  const scoreColors = { savingDiscipline: '#34c77b', investingSavvy: '#6c7bf7', spendControl: '#e5a63b', consistency: '#5eead4' };

  const filters: { key: FilterKey; label: string }[] = [
    { key: 'all', label: 'All' }, { key: 'saver', label: 'Saver' }, { key: 'investor', label: 'Investor' },
    { key: 'spender', label: 'Smart Spender' }, { key: 'streak', label: 'Streak' }, { key: 'balance', label: 'Balance' },
  ];

  return (
    <div className={`dashboard ${mounted ? 'mounted' : ''}`}>
      <div className="bg-container"><div className="grid-overlay" /></div>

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
                <li className="nav-item" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}><span className="nav-dot" /> Home</li>
                <li className="nav-item" onClick={() => navigate('/expenses')} style={{ cursor: 'pointer' }}><span className="nav-dot" /> Analytics</li>
                <li className="nav-item" onClick={() => navigate('/goals')} style={{ cursor: 'pointer' }}><span className="nav-dot" /> Goals</li>
                <li className="nav-item active"><span className="nav-dot" /> Achievements</li>
              </ul>
            </div>
            <div className="nav-group">
              <p className="nav-group-label">FINANCE</p>
              <ul>
                <li className="nav-item" onClick={() => navigate('/pay')} style={{ cursor: 'pointer' }}><span className="nav-dot" /> Transfer</li>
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
          <div className="title-section" style={{ opacity: 1, transform: 'none' }}>
            <div className="date-label">YOUR FINANCIAL JOURNEY</div>
            <h1 className="greeting">Achievements &amp; <em>Identity</em></h1>
          </div>

          {/* ─── Stats KPI Row ─── */}
          <div className="ach-stats-row">
            <div className="ach-stat-card">
              <span className="ach-stat-label">UNLOCKED</span>
              <span className="ach-stat-value">{unlockedCount}/{totalCount}</span>
              <span className="ach-stat-sub positive">{Math.round((unlockedCount/totalCount)*100)}% complete</span>
            </div>
            <div className="ach-stat-card">
              <span className="ach-stat-label">CURRENT RANK</span>
              <span className="ach-stat-value">{data.rank}</span>
              <span className="ach-stat-sub accent">{data.rankProgress}% → {data.nextRank}</span>
            </div>
            <div className="ach-stat-card">
              <span className="ach-stat-label">SAVING SCORE</span>
              <span className="ach-stat-value">{data.scoreCard.savingDiscipline}</span>
              <span className="ach-stat-sub positive">+12% this month</span>
            </div>
            <div className="ach-stat-card">
              <span className="ach-stat-label">INVEST SCORE</span>
              <span className="ach-stat-value">{data.scoreCard.investingSavvy}</span>
              <span className="ach-stat-sub positive">Top 11%</span>
            </div>
          </div>

          {/* ─── AI Identity Profile ─── */}
          <div className="ach-profile">
            <div className="ach-profile-main">
              <div className="ach-profile-status">
                <span className="dot" /> AI Identity Active
              </div>
              <h2 className="ach-profile-title">{data.aiSummaryTitle}</h2>
              <p className="ach-profile-desc">{data.aiDescription}</p>
              <div className="ach-profile-insight">
                <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
                </svg>
                {data.monthlyInsight}
              </div>
              <div className="ach-profile-tags">
                {data.tags.map(t => <span key={t} className="ach-tag">{t}</span>)}
              </div>
            </div>
            <div className="ach-rank-card">
              <span className="ach-rank-label">Current Tier</span>
              <div className="ach-rank-ring-wrap">
                <svg viewBox="0 0 100 100" className="ach-rank-ring">
                  <circle cx="50" cy="50" r="40" className="track" />
                  <circle cx="50" cy="50" r="40" className="progress"
                    strokeDasharray={`${(data.rankProgress / 100) * 251.2} 251.2`}
                  />
                </svg>
                <div className="ach-rank-center">
                  <span className="ach-rank-percent">{data.rankProgress}%</span>
                </div>
              </div>
              <span className="ach-rank-name">{data.rank}</span>
              <span className="ach-rank-next">Next: {data.nextRank}</span>
            </div>
          </div>

          {/* ─── Behavioral Scores ─── */}
          <div className="ach-scores-row">
            {[
              { label: 'Saving', value: data.scoreCard.savingDiscipline, color: scoreColors.savingDiscipline },
              { label: 'Investing', value: data.scoreCard.investingSavvy, color: scoreColors.investingSavvy },
              { label: 'Spending', value: data.scoreCard.spendControl, color: scoreColors.spendControl },
              { label: 'Consistency', value: data.scoreCard.consistency, color: scoreColors.consistency },
            ].map(s => (
              <div key={s.label} className="ach-score-card">
                <div className="ach-score-ring-wrap">
                  <ScoreRing value={s.value} color={s.color} />
                  <span className="ach-score-center">{s.value}</span>
                </div>
                <span className="ach-score-label">{s.label}</span>
              </div>
            ))}
          </div>

          {/* ─── Recently Unlocked ─── */}
          <div className="ach-gallery-header">
            <span className="ach-gallery-title">RECENTLY UNLOCKED</span>
          </div>
          <div className="ach-recent-strip">
            {recentlyUnlocked.map(b => (
              <div key={b.id} className="ach-recent-item">
                <span className="ach-recent-icon">{b.icon}</span>
                <div>
                  <div className="ach-recent-name">{b.title}</div>
                  <div className="ach-recent-date">
                    {b.unlockedDate && new Date(b.unlockedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ─── Gallery Header + Filters ─── */}
          <div className="ach-gallery-header" style={{ marginTop: 28 }}>
            <div>
              <div className="ach-gallery-title">ACHIEVEMENT GALLERY</div>
              <div className="ach-gallery-count">{unlockedCount} <span>of {totalCount} unlocked</span></div>
            </div>
          </div>
          <div className="ach-filters">
            {filters.map(f => (
              <button key={f.key} className={`ach-filter-btn ${filter === f.key ? 'active' : ''}`} onClick={() => setFilter(f.key)}>
                {f.label}
              </button>
            ))}
          </div>

          {/* ─── Card Grid ─── */}
          <div className="ach-grid">
            {filtered.map(badge => (
              <AchievementCard key={badge.id} badge={badge} />
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
