import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/dashboard.css';
import '../styles/investing.css';
import {
  VERDICT_CONFIG,
  IMPACT_CONFIG,
  SECTOR_COLORS,
  computePortfolioSummary,
  type MorningBriefCard,
  type StockHolding,
  type ParsedHolding,
  type PriceData,
  type PortfolioSummary,
} from '../lib/investing';

/* ═══════════════ HELPERS ═══════════════ */

function fmt(n: number) {
  return n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function fmtCurrency(n: number) {
  if (Math.abs(n) >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
  if (Math.abs(n) >= 1000) return `₹${(n / 1000).toFixed(2)}k`;
  return `₹${fmt(n)}`;
}

/* ─── Mini Sparkline ─── */
function MiniSparkline({ data, color, width = 80, height = 28 }: { data: number[]; color: string; width?: number; height?: number }) {
  if (!data || data.length < 2) {
    return <div style={{ width, height, backgroundColor: 'var(--bg3)', borderRadius: 4, opacity: 0.3 }} />;
  }
  const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
  const points = data.map((v, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - ((v - min) / range) * height,
  }));
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ width, height }}>
      <defs>
        <linearGradient id={`sp-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#sp-${color.replace('#', '')})`} />
      <path d={linePath} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─── Error Banner ─── */
function ErrorBanner({ message, onDismiss }: { message: string; onDismiss?: () => void }) {
  return (
    <div className="inv-error-banner">
      <span className="inv-error-icon">⚠️</span>
      <span className="inv-error-msg">{message}</span>
      {onDismiss && (
        <button className="inv-error-dismiss" onClick={onDismiss} aria-label="Dismiss error">✕</button>
      )}
    </div>
  );
}

/* ─── Rate-Limit Warning Banner ─── */
function RateLimitBanner({ count, total }: { count: number; total: number }) {
  return (
    <div className="inv-ratelimit-banner">
      <span>⚡</span>
      <span>
        Alpha Vantage rate limit reached — {count} of {total} stocks showing <strong>avg cost price</strong> as fallback.{' '}
        <a href="https://www.alphavantage.co/premium" target="_blank" rel="noopener noreferrer" className="inv-ratelimit-link">
          Upgrade for higher limits →
        </a>
      </span>
    </div>
  );
}

/* ─── Loading Animation ─── */
function LoadingAnimation({ step, steps: customSteps }: { step: number; steps?: string[] }) {
  const steps = customSteps ?? [
    'Reading your portfolio holdings...',
    "Fetching live stock prices...",
    "Fetching today's financial news...",
    'Generating AI verdicts with Groq...',
  ];
  const icons = ['📊', '📈', '📰', '🤖'];

  return (
    <div className="inv-loading-overlay">
      <div className="inv-loading-orb">
        <div className="inv-loading-ring" />
        <div className="inv-loading-ring" />
        <div className="inv-loading-ring" />
        <div className="inv-loading-core" />
      </div>
      <div>
        <div className="inv-loading-text">FinSight AI is analyzing your portfolio</div>
        <div className="inv-loading-sub">This usually takes 10–20 seconds</div>
      </div>
      <div className="inv-loading-steps">
        {steps.map((label, i) => (
          <div key={i} className={`inv-loading-step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
            <div className="inv-loading-step-icon">
              {i < step ? '✓' : icons[i] ?? '⏳'}
            </div>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Upload Zone ─── */
function UploadZone({ onFile }: { onFile: (file: File) => void }) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFile(file);
  }, [onFile]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  }, [onFile]);

  return (
    <div className="inv-upload-container">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="inv-upload-card"
      >
        <img 
          src="/assets/invest_preview.png" 
          alt="Portfolio Analysis" 
          className="inv-upload-preview-img"
        />
        <h2>Deep Portfolio Analysis</h2>
        <p>Upload your Groww order history to unlock AI-driven insights, live price tracking, and morning briefs.</p>
        
        <div
          className={`inv-upload-area ${dragOver ? 'drag-over' : ''}`}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            style={{ display: 'none' }}
            onChange={handleChange}
            id="portfolio-upload"
          />
          <div className="inv-upload-icon-circle">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </div>
          <div className="inv-upload-text">
            {dragOver ? 'Release to upload' : 'Choice your .xlsx file'}
          </div>
          <div className="inv-upload-sub">
            Drag & drop or click to browse
          </div>
        </div>

        <div className="inv-upload-hint">
          In Groww: <strong>Reports → Order History → Download (.xlsx)</strong>
        </div>

        <div className="broker-tags">
          <div className="broker-tag">Groww</div>
          <div className="broker-tag">Zerodha</div>
          <div className="broker-tag">Dhan</div>
        </div>
      </motion.div>
    </div>
  );
}

/* ─── Brief Card ─── */
function BriefCard({ card, index }: { card: MorningBriefCard; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const verdict = VERDICT_CONFIG[card.verdict] ?? VERDICT_CONFIG.HOLD;
  const impact = IMPACT_CONFIG[card.impact] ?? IMPACT_CONFIG.Neutral;
  const isPositiveMove = card.timeEcho?.priceMove?.startsWith('+');

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="inv-brief-card"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="inv-brief-card-top">
        <div className="inv-brief-card-stock">
          <div className="inv-brief-card-ticker-wrap">
            <span className="inv-brief-card-ticker">{card.ticker}</span>
            <span className="inv-brief-card-name">{card.name}</span>
          </div>
        </div>
        <div className="inv-brief-card-price-wrap">
          <span className="inv-brief-card-price">₹{fmt(card.currentPrice)}</span>
          <span className={`inv-brief-card-change ${card.dayChange >= 0 ? 'positive' : 'negative'}`}>
            {card.dayChange >= 0 ? '↑' : '↓'} {Math.abs(card.dayChange).toFixed(2)}%
          </span>
        </div>
        <div
          className="inv-verdict-badge"
          style={{ background: verdict.bg, color: verdict.color, border: `1px solid ${verdict.border}` }}
        >
          {verdict.label}
        </div>
      </div>

      <div className="inv-brief-card-body">
        <p className="inv-brief-summary">{card.summary}</p>

        {card.timeEcho && (
          <div className="inv-time-echo">
            <div className="inv-time-echo-header">
              <span className="inv-time-echo-label">⏳ Time Echo</span>
              <span className="inv-time-echo-date">{card.timeEcho.date}</span>
            </div>
            <p className="inv-time-echo-event">{card.timeEcho.event}</p>
            <p className="inv-time-echo-outcome">{card.timeEcho.outcome}</p>
            <div className={`inv-time-echo-move ${isPositiveMove ? 'positive' : 'negative'}`}>
              {card.timeEcho.priceMove}
              {card.timeEcho.recoveryDays > 0 && (
                <span style={{ opacity: 0.7, fontWeight: 400, marginLeft: 8 }}>
                  Recovery: {card.timeEcho.recoveryDays}d
                </span>
              )}
            </div>
          </div>
        )}

        <div className="inv-impact-row">
          <div className="inv-impact-badge" style={{ background: `${impact.color}15`, color: impact.color }}>
            {impact.icon} {card.impact}
          </div>
          <span className="inv-impact-reason">{card.impactReason}</span>
        </div>

        <AnimatePresence>
          {expanded && card.newsSources && card.newsSources.length > 0 && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="inv-news-section"
            >
              <div className="inv-news-label">News Sources</div>
              {card.newsSources.map((ns, i) => (
                <a
                  key={i}
                  href={ns.url !== '#' ? ns.url : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inv-news-item"
                  onClick={e => e.stopPropagation()}
                  style={{ textDecoration: 'none' }}
                >
                  <span className="inv-news-title">{ns.title}</span>
                  <div className="inv-news-meta">
                    <span className="inv-news-source">{ns.source}</span>
                    <span className="inv-news-time">{ns.timeAgo}</span>
                  </div>
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        className="inv-brief-expand-btn"
        onClick={e => { e.stopPropagation(); setExpanded(!expanded); }}
      >
        {expanded ? 'Collapse' : 'View news sources'}
        <span className={`inv-brief-expand-icon ${expanded ? 'expanded' : ''}`}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
    </motion.div>
  );
}

/* ─── Holdings Row ─── */
function HoldingRow({ stock }: { stock: StockHolding }) {
  const pnl = (stock.currentPrice - stock.avg_buy_price) * stock.shares;
  const pnlPercent = stock.avg_buy_price > 0 ? ((stock.currentPrice - stock.avg_buy_price) / stock.avg_buy_price) * 100 : 0;
  const sectorColor = SECTOR_COLORS[stock.sector] ?? '#6c7bf7';
  const sparkColor = stock.dayChange >= 0 ? '#34c77b' : '#f0564a';

  return (
    <div className="inv-holding-row">
      <div className="inv-stock-info">
        <span className="inv-stock-ticker">{stock.ticker}</span>
        <span className="inv-stock-name">{stock.name}</span>
        <span className="inv-stock-sector">
          <span className="inv-sector-dot" style={{ background: sectorColor }} />
          {stock.sector}
        </span>
      </div>
      <div>
        <span className={`inv-cell ${stock.priceRateLimited ? 'neutral' : ''}`}>
          ₹{fmt(stock.currentPrice)}
          {stock.priceRateLimited && <span style={{ fontSize: 9, marginLeft: 4, opacity: 0.6 }}>(avg)</span>}
        </span>
        <span className={`inv-cell-sub ${stock.dayChange >= 0 ? 'positive' : 'negative'}`} style={{ color: stock.dayChange >= 0 ? 'var(--green)' : 'var(--red)' }}>
          {stock.dayChange >= 0 ? '+' : ''}{stock.dayChange.toFixed(2)}%
        </span>
      </div>
      <div>
        <span className="inv-cell">{stock.shares}</span>
        <span className="inv-cell-sub">@ ₹{fmt(stock.avg_buy_price)}</span>
      </div>
      <div>
        <span className={`inv-cell ${pnl >= 0 ? 'positive' : 'negative'}`}>
          {pnl >= 0 ? '+' : ''}₹{fmt(Math.abs(pnl))}
        </span>
        <span className="inv-cell-sub" style={{ color: pnl >= 0 ? 'var(--green)' : 'var(--red)' }}>
          {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(1)}%
        </span>
      </div>
      <div>
        <span className="inv-cell">₹{fmt(stock.currentPrice * stock.shares)}</span>
      </div>
      <div className="inv-spark-cell">
        <MiniSparkline data={stock.sparkData} color={sparkColor} />
      </div>
    </div>
  );
}

/* ─── Sector Donut ─── */
function SectorDonut({ holdings }: { holdings: StockHolding[] }) {
  const sectorMap: Record<string, number> = {};
  holdings.forEach(h => {
    const val = h.currentPrice * h.shares;
    sectorMap[h.sector] = (sectorMap[h.sector] || 0) + val;
  });
  const sectors = Object.entries(sectorMap).sort((a, b) => b[1] - a[1]);
  const total = sectors.reduce((a, b) => a + b[1], 0);
  if (!total) return null;

  const cx = 80, cy = 80, outerR = 65, innerR = 40;
  let angle = -Math.PI / 2;

  const slices = sectors.map(([sector, value]) => {
    const sliceAngle = (value / total) * 2 * Math.PI;
    const start = angle, end = angle + sliceAngle;
    angle = end;
    const x1o = cx + outerR * Math.cos(start), y1o = cy + outerR * Math.sin(start);
    const x2o = cx + outerR * Math.cos(end),   y2o = cy + outerR * Math.sin(end);
    const x1i = cx + innerR * Math.cos(end),   y1i = cy + innerR * Math.sin(end);
    const x2i = cx + innerR * Math.cos(start), y2i = cy + innerR * Math.sin(start);
    const large = sliceAngle > Math.PI ? 1 : 0;
    const path = `M ${x1o} ${y1o} A ${outerR} ${outerR} 0 ${large} 1 ${x2o} ${y2o} L ${x1i} ${y1i} A ${innerR} ${innerR} 0 ${large} 0 ${x2i} ${y2i} Z`;
    const color = SECTOR_COLORS[sector] ?? '#6c7bf7';
    return { sector, value, path, color, percent: ((value / total) * 100).toFixed(1) };
  });

  return (
    <div className="inv-pie-container">
      <svg viewBox="0 0 160 160" className="inv-pie-svg">
        {slices.map((s, i) => (
          <path key={i} d={s.path} fill={s.color} stroke="var(--bg2)" strokeWidth="1.5" opacity="0.85">
            <title>{s.sector}: {s.percent}%</title>
          </path>
        ))}
        <circle cx={cx} cy={cy} r={innerR - 2} fill="var(--bg2)" />
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--white)" fontFamily="'JetBrains Mono', monospace">
          {fmtCurrency(total)}
        </text>
        <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9" fill="var(--white3)">Total Value</text>
      </svg>
      <div className="inv-pie-legend">
        {slices.map((s, i) => (
          <div key={i} className="inv-pie-legend-item">
            <div className="inv-pie-legend-dot" style={{ background: s.color }} />
            <span className="inv-pie-legend-label">{s.sector}</span>
            <span className="inv-pie-legend-value">{s.percent}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Portfolio Performance Chart (from holdings data) ─── */
function PortfolioPerformanceChart({ portfolio }: { portfolio: PortfolioSummary }) {
  const { totalInvested, totalValue } = portfolio;
  const points = 6;
  const data = Array.from({ length: points }, (_, i) => {
    const t = i / (points - 1);
    const smooth = t * t * (3 - 2 * t);
    return {
      label: ['6M ago', '5M', '4M', '3M', '1M', 'Now'][i],
      value: Math.round(totalInvested + (totalValue - totalInvested) * smooth),
    };
  });

  const width = 700, height = 200, padding = 60, rightPad = 30, topPad = 20;
  const maxVal = Math.max(...data.map(d => d.value)) * 1.05;
  const minVal = Math.min(...data.map(d => d.value)) * 0.95;
  const range = maxVal - minVal;
  const spacing = (width - padding - rightPad) / (data.length - 1);
  const getX = (i: number) => padding + i * spacing;
  const getY = (v: number) => height - padding + topPad - ((v - minVal) / range) * (height - padding);

  const pts = data.map((d, i) => ({ x: getX(i), y: getY(d.value), d }));
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${height - padding + topPad} L ${pts[0].x} ${height - padding + topPad} Z`;

  return (
    <div>
      <svg className="inv-perf-svg" viewBox={`0 0 ${width} ${height + topPad}`} preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="perf-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34c77b" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#34c77b" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4].map(i => {
          const y = height - padding + topPad - (i * (height - padding)) / 4;
          const value = minVal + (i * range) / 4;
          return (
            <g key={i}>
              <line x1={padding} y1={y} x2={width - rightPad} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              <text x={padding - 8} y={y + 4} textAnchor="end" fill="#6e7180" fontSize="10" fontFamily="'JetBrains Mono', monospace">
                {fmtCurrency(value)}
              </text>
            </g>
          );
        })}
        <path d={areaPath} fill="url(#perf-area)" />
        <path d={linePath} stroke="#34c77b" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="var(--bg2)" stroke="#34c77b" strokeWidth="2" />
            <text x={p.x} y={height - padding + topPad + 18} textAnchor="middle" fill="#6e7180" fontSize="11" fontWeight="500">
              {p.d.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN INVESTING PAGE
   ═══════════════════════════════════════════════════ */

type Stage = 'upload' | 'parsing' | 'fetching-prices' | 'ready' | 'analyzing' | 'done' | 'error';

export default function InvestingPage() {
  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<Stage>('upload');
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Portfolio data
  const [parsedHoldings, setParsedHoldings] = useState<ParsedHolding[]>([]);
  const [enrichedHoldings, setEnrichedHoldings] = useState<StockHolding[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [rateLimitedCount, setRateLimitedCount] = useState(0);
  const [fileName, setFileName] = useState('');

  // AI Brief
  const [briefs, setBriefs] = useState<MorningBriefCard[]>([]);
  const [briefError, setBriefError] = useState<string | null>(null);
  const [marketStatus] = useState<'open' | 'closed'>(() => {
    const now = new Date();
    const h = now.getHours(), m = now.getMinutes();
    const mins = h * 60 + m;
    const day = now.getDay();
    return (day >= 1 && day <= 5 && mins >= 555 && mins <= 930) ? 'open' : 'closed';
  });

  useEffect(() => setMounted(true), []);

  const fetchPrices = useCallback(async (holdings: ParsedHolding[]) => {
    const symbols = holdings.map(h => h.ticker).join(',');

    try {
      const res = await fetch(`http://localhost:8000/api/investing/prices/?symbols=${encodeURIComponent(symbols)}`);
      const json = await res.json();

      if (!res.ok || json.error) {
        setError(json.error ?? 'Failed to fetch live prices');
        setStage('error');
        return;
      }

      const prices: Record<string, (PriceData & { rateLimited: boolean }) | null> = json.prices;
      const rlCount: number = json.rateLimitedCount ?? 0;
      setRateLimitedCount(rlCount);

      const enriched: StockHolding[] = holdings.map(h => {
        const p = prices[h.ticker];
        const useAvgAsFallback = !p;
        return {
          ...h,
          currentPrice: p?.price ?? h.avg_buy_price,
          dayChange: p?.changePercent ?? 0,
          sparkData: p?.sparkData ?? [],
          priceRateLimited: useAvgAsFallback,
        };
      });

      setEnrichedHoldings(enriched);
      setPortfolio(computePortfolioSummary(enriched));
      setStage('ready');
      setLoadingStep(2);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error fetching prices');
      setStage('error');
    }
  }, []);

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    setBriefError(null);
    setStage('parsing');
    setLoadingStep(0);
    setFileName(file.name);

    try {
      const buffer = await file.arrayBuffer();
      const XLSX = await import('xlsx');
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      
      const rows = XLSX.utils.sheet_to_json(sheet, { range: 5, defval: '' }) as any[];
      
      const holdingsMap: Record<string, { name: string; buyQty: number; buyValue: number; sellQty: number; sellValue: number }> = {};
      
      const SECTOR_MAP: Record<string, string> = {
        RELIANCE: 'Oil & Gas', ONGC: 'Oil & Gas', IOC: 'Oil & Gas', BPCL: 'Oil & Gas',
        HDFCBANK: 'Banking', ICICIBANK: 'Banking', SBIN: 'Banking', AXISBANK: 'Banking', KOTAKBANK: 'Banking',
        INFY: 'IT Services', TCS: 'IT Services', WIPRO: 'IT Services', HCLTECH: 'IT Services', TECHM: 'IT Services',
        TATAMOTORS: 'Automobile', MARUTI: 'Automobile', M_M: 'Automobile', BAJAJ_AUTO: 'Automobile',
        SUNPHARMA: 'Pharma', DRREDDY: 'Pharma', CIPLA: 'Pharma', DIVISLAB: 'Pharma',
        HINDUNILVR: 'FMCG', ITC: 'FMCG', NESTLEIND: 'FMCG',
        TITAN: 'Consumer', DMART: 'Retail', ADANIENT: 'Conglomerate', LT: 'Infrastructure',
        NTPC: 'Power', POWERGRID: 'Power', JSWSTEEL: 'Steel', TATASTEEL: 'Steel'
      };

      for (const row of rows) {
        const orderStatus = String(row['Order status'] || '').trim().toUpperCase();
        if (orderStatus !== 'EXECUTED') continue;

        const symbol = String(row['Symbol'] || '').trim();
        const type = String(row['Type'] || '').trim().toUpperCase();
        const qty = parseFloat(String(row['Quantity']).replace(/,/g, '')) || 0;
        const val = parseFloat(String(row['Value']).replace(/,/g, '')) || 0;
        const name = String(row['Stock name'] || symbol).trim();

        if (!symbol || !qty || !val) continue;

        if (!holdingsMap[symbol]) {
          holdingsMap[symbol] = { name, buyQty: 0, buyValue: 0, sellQty: 0, sellValue: 0 };
        }

        if (type.includes('BUY') || type === 'B') {
          holdingsMap[symbol].buyQty += qty;
          holdingsMap[symbol].buyValue += val;
        } else if (type.includes('SELL') || type === 'S') {
          holdingsMap[symbol].sellQty += qty;
          holdingsMap[symbol].sellValue += val;
        }
      }

      const holdings: ParsedHolding[] = [];
      for (const [ticker, data] of Object.entries(holdingsMap)) {
        const netQty = data.buyQty - data.sellQty;
        if (netQty > 0) {
          const avg_buy_price = data.buyQty > 0 ? data.buyValue / data.buyQty : 0;
          const total_invested = data.buyValue - data.sellValue;
          
          holdings.push({
            ticker,
            name: data.name,
            sector: SECTOR_MAP[ticker.replace(/[^A-Z]/g, '')] || 'Equity',
            shares: Math.round(netQty * 100) / 100,
            avg_buy_price: Math.round(avg_buy_price * 100) / 100,
            total_invested: Math.round(total_invested * 100) / 100
          });
        }
      }

      if (!holdings.length) {
        throw new Error("No active holdings found (net quantity <= 0) or incorrect file format.");
      }

      setParsedHoldings(holdings);
      setStage('fetching-prices');
      setLoadingStep(1);

      await fetchPrices(holdings);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error during file parsing');
      setStage('error');
    }
  }, [fetchPrices]);

  const handleGenerateBrief = useCallback(async () => {
    setBriefError(null);
    setBriefs([]);
    setStage('analyzing');
    setLoadingStep(0);

    const timers = [
      setTimeout(() => setLoadingStep(1), 1500),
      setTimeout(() => setLoadingStep(2), 3000),
      setTimeout(() => setLoadingStep(3), 5000),
    ];

    try {
      const symbols = parsedHoldings.map(h => h.ticker).join(',');
      const newsRes = await fetch(`http://localhost:8000/api/investing/news/?tickers=${encodeURIComponent(symbols)}`);
      const newsJson = newsRes.ok ? await newsRes.json() : { byTicker: {} };

      const pricesMap: Record<string, { price: number; changePercent: number }> = {};
      enrichedHoldings.forEach(h => {
        pricesMap[h.ticker] = { price: h.currentPrice, changePercent: h.dayChange };
      });

      setLoadingStep(2);

      const analyzeRes = await fetch('http://localhost:8000/api/investing/analyze/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          holdings: parsedHoldings,
          news: newsJson.byTicker ?? {},
          prices: pricesMap,
        }),
      });

      const analyzeJson = await analyzeRes.json();
      timers.forEach(clearTimeout);

      if (!analyzeRes.ok || analyzeJson.error) {
        setBriefError(analyzeJson.error ?? `Analysis failed (HTTP ${analyzeRes.status})`);
        setStage('ready');
        return;
      }

      const sparkMap: Record<string, number[]> = {};
      enrichedHoldings.forEach(h => { sparkMap[h.ticker] = h.sparkData; });

      const finalBriefs: MorningBriefCard[] = (analyzeJson.briefs || []).map((b: MorningBriefCard) => ({
        ...b,
        stockId: b.ticker?.toLowerCase() ?? '',
        sparkData: sparkMap[b.ticker] ?? b.sparkData ?? [],
      }));

      setBriefs(finalBriefs);
      setStage('done');
    } catch (e) {
      timers.forEach(clearTimeout);
      setBriefError(e instanceof Error ? e.message : 'Unexpected error during AI analysis');
      setStage('ready');
    }
  }, [parsedHoldings, enrichedHoldings]);

  const isLoading = stage === 'parsing' || stage === 'fetching-prices' || stage === 'analyzing';
  const showPortfolio = stage === 'ready' || stage === 'analyzing' || stage === 'done';
  const lastUpdated = mounted ? new Date().toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  }) + ' IST' : '';

  const briefLoadingSteps = [
    'Fetching portfolio news...',
    'Analysing market context...',
    'Calling Groq AI...',
    'Processing AI verdicts...',
  ];

  return (
    <div className={`investing-page ${mounted ? 'mounted' : ''}`}>
      <div className="scroll-container">
        <div className="title-section">
          <div className="inv-subtitle">
            <div className="date-label">FINSIGHT AI — INVESTMENT PORTFOLIO</div>
            <div className={`market-status ${marketStatus}`}>
              {marketStatus === 'open' ? 'Market Open' : 'Market Closed'}
            </div>
          </div>
          <h1 className="greeting">Your <em>Morning Brief</em></h1>
          <div className="inv-timestamp">{lastUpdated}</div>
        </div>

        {error && (
          <ErrorBanner message={error} onDismiss={() => { setError(null); setStage('upload'); }} />
        )}

        <AnimatePresence mode="wait">
          {(stage === 'upload' || stage === 'error') && !isLoading && (
            <motion.div 
              key="upload-zone"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <UploadZone onFile={handleFile} />
            </motion.div>
          )}

          {isLoading && stage !== 'analyzing' && (
            <motion.div 
              key="loading-parsing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="card" 
              style={{ marginBottom: 14 }}
            >
              <LoadingAnimation step={loadingStep} steps={[
                'Parsing your XLSX file...',
                'Fetching live prices from Alpha Vantage...',
                'Calculating portfolio summary...',
              ]} />
            </motion.div>
          )}
        </AnimatePresence>

        {showPortfolio && portfolio && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="inv-file-banner">
              <span className="inv-file-icon">📋</span>
              <span>
                Loaded <strong>{fileName}</strong> · {enrichedHoldings.length} holdings · {' '}
                <button className="inv-reupload-btn" onClick={() => { setStage('upload'); setBriefs([]); setError(null); }}>
                  Upload different file
                </button>
              </span>
            </div>

            {rateLimitedCount > 0 && (
              <RateLimitBanner count={rateLimitedCount} total={enrichedHoldings.length} />
            )}

            <div className="inv-stats-row">
              {[
                { label: 'Portfolio Value', value: fmtCurrency(portfolio.totalValue), sub: portfolio.dayPnL >= 0 ? '+' : '-', subVal: `${fmtCurrency(Math.abs(portfolio.dayPnL))} today (${portfolio.dayPnLPercent >= 0 ? '+' : ''}${portfolio.dayPnLPercent.toFixed(2)}%)`, positive: portfolio.dayPnL >= 0 },
                { label: 'Total Returns', value: fmtCurrency(portfolio.totalPnL), sub: portfolio.totalPnL >= 0 ? '+' : '-', subVal: `${portfolio.totalPnLPercent.toFixed(2)}% all time`, positive: portfolio.totalPnL >= 1, valueColor: portfolio.totalPnL >= 0 ? 'var(--green)' : 'var(--red)' },
                { label: 'Best Performer', value: portfolio.bestPerformer, sub: '+', subVal: `${portfolio.bestPerformerPct.toFixed(1)}%`, positive: true },
                { label: 'Needs Watch', value: portfolio.worstPerformer, sub: portfolio.worstPerformerPct >= 0 ? '+' : '', subVal: `${portfolio.worstPerformerPct.toFixed(1)}%`, positive: portfolio.worstPerformerPct >= 0 }
              ].map((stat, i) => (
                <div className="inv-stat-card" key={i}>
                  <span className="inv-stat-label">{stat.label}</span>
                  <span className="inv-stat-value" style={stat.valueColor ? { color: stat.valueColor } : {}}>{stat.value}</span>
                  <span className={`inv-stat-change ${stat.positive ? 'positive' : 'negative'}`}>
                    {stat.positive ? '↑' : '↓'} {stat.subVal}
                  </span>
                </div>
              ))}
            </div>

            <div className="inv-allocation-grid">
              <div className="card card-large">
                <div className="card-header">
                  <h3>PORTFOLIO PERFORMANCE</h3>
                  <span className="month-tag">Invested → Current</span>
                </div>
                <div className="card-content">
                  <PortfolioPerformanceChart portfolio={portfolio} />
                  <div className="inv-perf-stats">
                    <div className="inv-perf-stat">
                      <span className="inv-perf-stat-label">Invested</span>
                      <span className="inv-perf-stat-value">{fmtCurrency(portfolio.totalInvested)}</span>
                    </div>
                    <div className="inv-perf-stat">
                      <span className="inv-perf-stat-label">Current</span>
                      <span className="inv-perf-stat-value">{fmtCurrency(portfolio.totalValue)}</span>
                    </div>
                    <div className="inv-perf-stat">
                      <span className="inv-perf-stat-label">P&L</span>
                      <span className="inv-perf-stat-value" style={{ color: portfolio.totalPnL >= 0 ? 'var(--green)' : 'var(--red)' }}>
                        {portfolio.totalPnL >= 0 ? '+' : ''}{portfolio.totalPnLPercent.toFixed(2)}%
                      </span>
                    </div>
                    <div className="inv-perf-stat">
                      <span className="inv-perf-stat-label">Holdings</span>
                      <span className="inv-perf-stat-value">{enrichedHoldings.length}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card card-large">
                <div className="card-header">
                  <h3>SECTOR ALLOCATION</h3>
                </div>
                <div className="card-content">
                  <SectorDonut holdings={enrichedHoldings} />
                </div>
              </div>
            </div>

            <div className="card inv-holdings-card">
              <div className="card-header">
                <h3>YOUR HOLDINGS</h3>
                <span className="month-tag">{enrichedHoldings.length} stocks</span>
              </div>
              <div className="card-content">
                <div className="inv-holdings-header">
                  <span>Stock</span>
                  <span>LTP</span>
                  <span>Qty / Avg</span>
                  <span>P&L</span>
                  <span>Value</span>
                  <span style={{ textAlign: 'right' }}>7D</span>
                </div>
                {enrichedHoldings.map(stock => (
                  <HoldingRow key={stock.ticker} stock={stock} />
                ))}
              </div>
            </div>

            {stage === 'ready' && (
              <div className="inv-brief-cta-wrap">
                <button className="inv-brief-cta" onClick={handleGenerateBrief} id="generate-brief-btn">
                  <div className="cta-icon">✨</div>
                  Generate AI Morning Brief
                </button>
              </div>
            )}

            {briefError && <ErrorBanner message={briefError} onDismiss={() => setBriefError(null)} />}

            {stage === 'analyzing' && (
              <div className="card" style={{ marginBottom: 14 }}>
                <LoadingAnimation step={loadingStep} steps={briefLoadingSteps} />
              </div>
            )}

            {stage === 'done' && briefs.length > 0 && (
              <div className="inv-brief-section">
                <div className="inv-brief-header">
                  <div>
                    <div className="inv-brief-title">FINSIGHT AI MORNING BRIEF</div>
                    <div style={{ fontSize: 11, color: 'var(--white3)', marginTop: 4 }}>
                      {briefs.length} stocks analyzed · {lastUpdated}
                    </div>
                  </div>
                </div>

                <div className="inv-brief-grid">
                  {briefs.map((card, index) => (
                    <BriefCard key={card.ticker ?? index} card={card} index={index} />
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}>
                  <button className="inv-brief-cta" onClick={handleGenerateBrief}>
                    Regenerate Brief
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
