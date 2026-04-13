// src/lib/investing.ts
// ─── FinSight AI — Investing Types, Config & Helpers ───
// All mock/demo data removed. Data comes from live APIs.

export type Verdict = 'BUY' | 'HOLD' | 'WATCH' | 'CAUTION';
export type Impact = 'Positive' | 'Negative' | 'Neutral';

export interface ParsedHolding {
  ticker: string;
  name: string;
  sector: string;
  shares: number;
  avg_buy_price: number;
  total_invested: number;
}

export interface PriceData {
  price: number;
  change: number;
  changePercent: number;
  prevClose: number;
  sparkData: number[];
  rateLimited?: boolean;
}

export interface StockHolding extends ParsedHolding {
  currentPrice: number;
  dayChange: number;  // percent
  sparkData: number[];
  priceRateLimited?: boolean;
}

export interface TimeEcho {
  date: string;
  event: string;
  outcome: string;
  priceMove: string;
  recoveryDays: number;
}

export interface NewsSource {
  title: string;
  source: string;
  timeAgo: string;
  url: string;
}

export interface MorningBriefCard {
  stockId: string;
  ticker: string;
  name: string;
  currentPrice: number;
  dayChange: number;
  verdict: Verdict;
  summary: string;
  timeEcho: TimeEcho;
  impact: Impact;
  impactReason: string;
  newsSources: NewsSource[];
  sparkData?: number[];
}

export interface PortfolioSummary {
  totalValue: number;
  totalInvested: number;
  totalPnL: number;
  totalPnLPercent: number;
  dayPnL: number;
  dayPnLPercent: number;
  bestPerformer: string;
  bestPerformerPct: number;
  worstPerformer: string;
  worstPerformerPct: number;
}

/** Compute portfolio summary from enriched holdings */
export function computePortfolioSummary(holdings: StockHolding[]): PortfolioSummary {
  let totalValue = 0;
  let totalInvested = 0;
  let dayPnL = 0;
  let bestPct = -Infinity;
  let worstPct = Infinity;
  let bestTicker = '';
  let worstTicker = '';

  for (const h of holdings) {
    const value = h.currentPrice * h.shares;
    const invested = h.total_invested;
    totalValue += value;
    totalInvested += invested;
    dayPnL += (h.currentPrice - (h.currentPrice / (1 + h.dayChange / 100))) * h.shares;

    const pnlPct = h.avg_buy_price > 0 ? ((h.currentPrice - h.avg_buy_price) / h.avg_buy_price) * 100 : 0;
    if (pnlPct > bestPct) { bestPct = pnlPct; bestTicker = h.ticker; }
    if (pnlPct < worstPct) { worstPct = pnlPct; worstTicker = h.ticker; }
  }

  const totalPnL = totalValue - totalInvested;
  const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;
  const dayPnLPercent = totalValue > 0 ? (dayPnL / totalValue) * 100 : 0;

  return {
    totalValue: Math.round(totalValue * 100) / 100,
    totalInvested: Math.round(totalInvested * 100) / 100,
    totalPnL: Math.round(totalPnL * 100) / 100,
    totalPnLPercent: Math.round(totalPnLPercent * 100) / 100,
    dayPnL: Math.round(dayPnL * 100) / 100,
    dayPnLPercent: Math.round(dayPnLPercent * 100) / 100,
    bestPerformer: bestTicker,
    bestPerformerPct: Math.round(bestPct * 100) / 100,
    worstPerformer: worstTicker,
    worstPerformerPct: Math.round(worstPct * 100) / 100,
  };
}

// ─── Verdict Colors ───
export const VERDICT_CONFIG: Record<Verdict, { color: string; bg: string; border: string; label: string }> = {
  BUY:     { color: '#34c77b', bg: 'rgba(52, 199, 123, 0.08)', border: 'rgba(52, 199, 123, 0.2)', label: 'BUY' },
  HOLD:    { color: '#5b93e8', bg: 'rgba(91, 147, 232, 0.08)', border: 'rgba(91, 147, 232, 0.2)', label: 'HOLD' },
  WATCH:   { color: '#e5a63b', bg: 'rgba(229, 166, 59, 0.08)', border: 'rgba(229, 166, 59, 0.2)', label: 'WATCH' },
  CAUTION: { color: '#f0564a', bg: 'rgba(240, 86, 74, 0.08)',  border: 'rgba(240, 86, 74, 0.2)',  label: 'CAUTION' },
};

export const IMPACT_CONFIG: Record<Impact, { color: string; icon: string }> = {
  Positive: { color: '#34c77b', icon: '↑' },
  Negative: { color: '#f0564a', icon: '↓' },
  Neutral:  { color: '#e5a63b', icon: '→' },
};

// ─── Sector colors ───
export const SECTOR_COLORS: Record<string, string> = {
  'Oil & Gas':     '#f0564a',
  'Banking':       '#5b93e8',
  'IT Services':   '#8b7cf6',
  'Automobile':    '#34c77b',
  'Pharma':        '#e5a63b',
  'FMCG':          '#5eead4',
  'Metals':        '#f4a261',
  'Steel':         '#e76f51',
  'Infrastructure':'#2a9d8f',
  'Power':         '#f6bd60',
  'NBFC':          '#84a98c',
  'Healthcare':    '#52b788',
  'Consumer':      '#b7b7a4',
  'Retail':        '#a8dadc',
  'Mining':        '#7b7b8a',
  'Ports':         '#457b9d',
  'Conglomerate':  '#1d3557',
  'Equity':        '#6c7bf7',
};
