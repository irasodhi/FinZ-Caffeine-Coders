/* ═══════════════════════════════════════════════════
   FINZ — Achievements & Financial Identity Data Layer
   ═══════════════════════════════════════════════════ */

export type RankTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Elite';

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'saver' | 'investor' | 'spender' | 'streak' | 'balance';
  tier: RankTier;
  unlocked: boolean;
  progress: number;
  statLabel: string;
  statValue: string;
  graphData: number[];
  unlockedDate?: string;
  nftImageUrl?: string;
}

export interface FinancialProfile {
  rank: RankTier;
  rankProgress: number;
  nextRank: RankTier;
  aiSummaryTitle: string;
  aiDescription: string;
  tags: string[];
  monthlyInsight: string;
  scoreCard: {
    savingDiscipline: number;
    investingSavvy: number;
    spendControl: number;
    consistency: number;
  };
}

export const CATEGORY_LABELS: Record<Badge['category'], { label: string }> = {
  saver:    { label: 'Saver' },
  investor: { label: 'Investor' },
  spender:  { label: 'Smart Spender' },
  streak:   { label: 'Streak' },
  balance:  { label: 'Balance' },
};

export const DUMMY_ACHIEVEMENTS_DATA: FinancialProfile & { badges: Badge[] } = {
  rank: 'Gold',
  rankProgress: 75,
  nextRank: 'Platinum',
  aiSummaryTitle: 'Ambitious Accumulator',
  aiDescription: 'Your financial behavior reveals a high risk-tolerance paired with sharp investing instincts. You consistently chase growth opportunities but would benefit from building a stronger safety net.',
  tags: ['High Risk', 'Aggressive Growth', 'Tech Heavy', 'High Momentum', 'Alpha Seeker', 'Data Driven'],
  monthlyInsight: "Your saving discipline improved by 12% this month. You're 80% closer to Platinum Tier.",
  scoreCard: { savingDiscipline: 64, investingSavvy: 89, spendControl: 72, consistency: 81 },
  badges: [
    {
      id: 'b1', title: 'First ₹1K Saved',
      description: 'Saved your first ₹1,000 — the journey begins here.',
      icon: '💰', category: 'saver', tier: 'Bronze', unlocked: true, progress: 100,
      statLabel: 'Saved', statValue: '₹1,000',
      graphData: [0, 200, 400, 600, 800, 1000],
      unlockedDate: '2025-09-12',
    },
    {
      id: 'b2', title: '₹50K Milestone',
      description: 'Total savings crossed ₹50,000. Discipline pays.',
      icon: '🏆', category: 'saver', tier: 'Gold', unlocked: true, progress: 100,
      statLabel: 'Saved', statValue: '₹52,400',
      graphData: [5000, 12000, 22000, 31000, 42000, 52400],
      unlockedDate: '2026-02-20',
    },
    {
      id: 'b3', title: 'First Investment',
      description: 'Made your first investment into a diversified fund.',
      icon: '📈', category: 'investor', tier: 'Bronze', unlocked: true, progress: 100,
      statLabel: 'Invested', statValue: '₹5,000',
      graphData: [0, 0, 0, 5000, 5100, 5200],
      unlockedDate: '2025-10-05',
    },
    {
      id: 'b4', title: 'Portfolio Builder',
      description: 'Built a portfolio across 3+ asset classes.',
      icon: '💼', category: 'investor', tier: 'Silver', unlocked: true, progress: 100,
      statLabel: 'Growth', statValue: '+42%',
      graphData: [20, 35, 30, 50, 45, 70, 85],
      unlockedDate: '2026-01-15',
    },
    {
      id: 'b5', title: 'Frugal Sage',
      description: 'Reduced discretionary spending by 30% for two months.',
      icon: '🧘', category: 'spender', tier: 'Silver', unlocked: true, progress: 100,
      statLabel: 'Reduced', statValue: '₹30K',
      graphData: [100, 95, 88, 78, 72, 65, 50],
      unlockedDate: '2026-03-10',
    },
    {
      id: 'b6', title: '30-Day Streak',
      description: 'Saved money every single day for an entire month.',
      icon: '🔥', category: 'streak', tier: 'Gold', unlocked: true, progress: 100,
      statLabel: 'Streak', statValue: '30 Days',
      graphData: [1, 5, 10, 15, 20, 25, 30],
      unlockedDate: '2026-03-30',
    },
    {
      id: 'b7', title: 'Tax Wizard',
      description: 'Maximized 80C deductions and shielded ₹1.5L this FY.',
      icon: '🛡️', category: 'balance', tier: 'Gold', unlocked: true, progress: 100,
      statLabel: 'Shielded', statValue: '₹1.5L',
      graphData: [20, 20, 50, 75, 100],
      unlockedDate: '2026-03-31',
    },
    {
      id: 'b8', title: 'Debt Destroyer',
      description: 'Pay off 50% of outstanding high-interest debt.',
      icon: '⚔️', category: 'balance', tier: 'Platinum', unlocked: false, progress: 45,
      statLabel: 'Paid', statValue: '₹60K / ₹1.3L',
      graphData: [10, 20, 30, 45, 45, 45],
    },
    {
      id: 'b9', title: 'Fortress Vault',
      description: 'Build a safety net covering 6 months of expenses.',
      icon: '🏰', category: 'saver', tier: 'Platinum', unlocked: false, progress: 18,
      statLabel: 'Progress', statValue: '1 / 6 Mo',
      graphData: [0, 0, 5, 10, 18],
    },
    {
      id: 'b10', title: 'Diversification Pro',
      description: 'Invest across 5 different asset classes.',
      icon: '🌐', category: 'investor', tier: 'Diamond', unlocked: false, progress: 40,
      statLabel: 'Classes', statValue: '2 / 5',
      graphData: [10, 20, 20, 30, 40],
    },
    {
      id: 'b11', title: '90-Day Streak',
      description: 'Maintain a daily saving habit for 90 consecutive days.',
      icon: '⚡', category: 'streak', tier: 'Diamond', unlocked: false, progress: 33,
      statLabel: 'Streak', statValue: '30 / 90',
      graphData: [1, 5, 10, 15, 20, 25, 30],
    },
    {
      id: 'b12', title: 'Balance Maestro',
      description: 'Maintain the 50/30/20 budget ratio for 3 months.',
      icon: '⚖️', category: 'balance', tier: 'Elite', unlocked: false, progress: 10,
      statLabel: 'Ratio', statValue: '0 / 3 Mo',
      graphData: [0, 5, 8, 10],
    },
  ]
};
