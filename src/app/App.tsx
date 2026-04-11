import { useState, useMemo, useEffect } from "react";
import { Toaster, toast } from "sonner";
import { Plus, Users, History, Edit, Trash2, Sparkles, Wallet } from "lucide-react";
import { GoalDialog } from "./components/GoalDialog";
import { GroupGoalCard, GroupGoal, GroupGoalMember } from "./components/GroupGoalCard";
import { GroupGoalDialog } from "./components/GroupGoalDialog";
import { CompletedGoalsDialog, CompletedGoal } from "./components/CompletedGoalsDialog";
import { InputDialog } from "./components/InputDialog";
import { getGoalInsight } from "./utils/goalAdvisor";
import { getBalance, addTransaction } from "../services/transactionService";

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  category?: string;
  deadline?: string;
  monthlyContribution?: number;
}

const S = {
  page: {
    background: "#0F111A",
    minHeight: "100vh",
    color: "#ffffff",
    fontFamily: "'Inter', sans-serif",
    padding: "32px 32px 80px",
  } as React.CSSProperties,

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "28px",
  } as React.CSSProperties,

  badge: {
    display: "inline-block",
    padding: "4px 12px",
    background: "#1C1F2B",
    border: "1px solid #2A2E3E",
    borderRadius: "6px",
    marginBottom: "12px",
  } as React.CSSProperties,

  badgeText: {
    fontSize: "11px",
    fontWeight: 900,
    background: "linear-gradient(to right, #60a5fa, #6366f1)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: "0.2em",
    textTransform: "uppercase" as const,
  },

  h1: {
    fontSize: "44px",
    fontWeight: 800,
    margin: 0,
    lineHeight: 1.1,
    display: "flex",
    alignItems: "baseline",
    gap: "10px",
  } as React.CSSProperties,

  h1Accent: {
    color: "#6366f1",
    fontStyle: "italic",
    fontFamily: "Georgia, serif",
  } as React.CSSProperties,

  subtitle: {
    color: "#7a7f94",
    fontSize: "14px",
    marginTop: "8px",
  } as React.CSSProperties,

  btnRow: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap" as const,
    alignItems: "center",
  } as React.CSSProperties,

  btnPrimary: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    background: "#1C1F2B",
    border: "1px solid #2A2E3E",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
    transition: "background 0.15s",
  } as React.CSSProperties,

  btnHistory: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    background: "#1C1F2B",
    border: "1px solid #2A2E3E",
    borderRadius: "8px",
    color: "#f59e0b",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
  } as React.CSSProperties,

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "16px",
    marginBottom: "20px",
  } as React.CSSProperties,

  statCard: {
    background: "#161822",
    border: "1px solid #222635",
    borderRadius: "12px",
    padding: "20px 24px",
  } as React.CSSProperties,

  statLabel: {
    fontSize: "11px",
    fontWeight: 700,
    color: "#6b7280",
    textTransform: "uppercase" as const,
    letterSpacing: "0.12em",
    marginBottom: "10px",
  } as React.CSSProperties,

  statValue: {
    fontSize: "32px",
    fontWeight: 700,
    color: "#fff",
    marginBottom: "6px",
  } as React.CSSProperties,

  statSub: {
    fontSize: "13px",
    fontWeight: 500,
  } as React.CSSProperties,

  progressCard: {
    background: "#161822",
    border: "1px solid #222635",
    borderRadius: "12px",
    padding: "20px 24px",
    marginBottom: "24px",
  } as React.CSSProperties,

  progressTitle: {
    fontSize: "17px",
    fontWeight: 700,
    color: "#fff",
    marginBottom: "14px",
  } as React.CSSProperties,

  progressTrack: {
    height: "8px",
    background: "#1A1D2E",
    borderRadius: "100px",
    overflow: "hidden",
    marginBottom: "10px",
  } as React.CSSProperties,

  progressBar: (pct: number) => ({
    height: "100%",
    width: `${Math.min(pct, 100)}%`,
    background: "linear-gradient(to right, #3b82f6, #6366f1)",
    borderRadius: "100px",
    transition: "width 0.6s ease",
  } as React.CSSProperties),

  progressMeta: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "13px",
    fontWeight: 500,
  } as React.CSSProperties,

  tabsRow: {
    display: "flex",
    gap: "2px",
    background: "#10121C",
    border: "1px solid #1C1F2B",
    borderRadius: "8px",
    padding: "4px",
    marginBottom: "20px",
    width: "fit-content",
  } as React.CSSProperties,

  tab: (active: boolean) => ({
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
    border: "none",
    background: active ? "#1C1F2B" : "transparent",
    color: active ? "#fff" : "#6b7280",
    transition: "all 0.15s",
  } as React.CSSProperties),

  goalsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "16px",
  } as React.CSSProperties,

  goalCard: {
    background: "#161822",
    border: "1px solid #222635",
    borderRadius: "12px",
    padding: "18px 20px",
    transition: "border-color 0.15s",
    cursor: "default",
  } as React.CSSProperties,

  goalCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "14px",
  } as React.CSSProperties,

  goalName: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "16px",
    fontWeight: 600,
    color: "#fff",
    marginBottom: "2px",
  } as React.CSSProperties,

  goalCategory: {
    fontSize: "12px",
    color: "#6b7280",
  } as React.CSSProperties,

  goalActions: {
    display: "flex",
    gap: "4px",
  } as React.CSSProperties,

  iconBtn: {
    background: "transparent",
    border: "none",
    color: "#6b7280",
    cursor: "pointer",
    padding: "4px",
    borderRadius: "4px",
    display: "flex",
    alignItems: "center",
    transition: "color 0.15s",
  } as React.CSSProperties,

  goalAmounts: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: "10px",
  } as React.CSSProperties,

  goalAmountCurrent: {
    fontSize: "22px",
    fontWeight: 700,
    color: "#fff",
  } as React.CSSProperties,

  goalAmountTarget: {
    fontSize: "16px",
    fontWeight: 500,
    color: "#6b7280",
  } as React.CSSProperties,

  goalProgressTrack: {
    height: "6px",
    background: "#1A1D2E",
    borderRadius: "100px",
    overflow: "hidden",
    marginBottom: "8px",
  } as React.CSSProperties,

  goalProgressBar: (pct: number) => ({
    height: "100%",
    width: `${Math.min(pct, 100)}%`,
    background: "#22c55e",
    borderRadius: "100px",
  } as React.CSSProperties),

  goalMeta: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "12px",
    marginBottom: "10px",
  } as React.CSSProperties,

  insightBox: (type: string) => {
    const map: Record<string, { bg: string; border: string; color: string }> = {
      success: { bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.2)", color: "#6ee7b7" },
      warning: { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)", color: "#fcd34d" },
      encourage: { bg: "rgba(59,130,246,0.08)", border: "rgba(59,130,246,0.2)", color: "#93c5fd" },
      danger: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.2)", color: "#fca5a5" },
      tip: { bg: "#1A1C28", border: "#2A2E3E", color: "#94a3b8" },
    };
    const t = map[type] ?? map.tip;
    return {
      background: t.bg,
      border: `1px solid ${t.border}`,
      color: t.color,
      borderRadius: "8px",
      padding: "8px 12px",
      fontSize: "12px",
      display: "flex",
      alignItems: "flex-start",
      gap: "6px",
      marginBottom: "10px",
    } as React.CSSProperties;
  },

  goalBtns: {
    display: "flex",
    gap: "8px",
    marginTop: "10px",
  } as React.CSSProperties,

  addFundsBtn: {
    flex: 1,
    padding: "7px 0",
    background: "rgba(16,185,129,0.1)",
    border: "1px solid rgba(16,185,129,0.25)",
    borderRadius: "8px",
    color: "#4ade80",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
  } as React.CSSProperties,

  withdrawBtn: {
    flex: 1,
    padding: "7px 0",
    background: "#10121C",
    border: "1px solid #222635",
    borderRadius: "8px",
    color: "#6b7280",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
  } as React.CSSProperties,

  completeBtn: {
    width: "100%",
    padding: "9px 0",
    background: "#22c55e",
    border: "none",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "13px",
    fontWeight: 700,
    cursor: "pointer",
    marginTop: "10px",
    boxShadow: "0 0 15px rgba(34,197,94,0.3)",
  } as React.CSSProperties,

  emptyState: {
    background: "#161822",
    border: "1px dashed #2A2E3E",
    borderRadius: "12px",
    padding: "60px 40px",
    textAlign: "center" as const,
    color: "#6b7280",
  } as React.CSSProperties,

  emptyBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    marginTop: "16px",
    padding: "9px 20px",
    background: "#1C1F2B",
    border: "1px solid #2A2E3E",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
  } as React.CSSProperties,
};

function GoalCardComponent({
  goal,
  walletBalance,
  onEdit,
  onDelete,
  onUpdateAmount,
  onComplete,
}: {
  goal: Goal;
  walletBalance: number;
  onEdit: (g: Goal) => void;
  onDelete: (id: string) => void;
  onUpdateAmount: (id: string, newGoalAmount: number, deductFromWallet: number) => void;
  onComplete: (g: Goal) => void;
}) {
  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const remaining = goal.targetAmount - goal.currentAmount;
  const insight = getGoalInsight(goal);
  const [addOpen, setAddOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleAdd = (value: string) => {
    const amount = parseFloat(value);
    if (isNaN(amount) || amount <= 0) { toast.error("Enter a valid amount"); return; }
    if (goal.currentAmount + amount > goal.targetAmount) { toast.error("Cannot exceed target!"); return; }
    if (amount > walletBalance) { toast.error(`Insufficient wallet balance! Available: ₹${walletBalance.toLocaleString()}`); return; }
    onUpdateAmount(goal.id, goal.currentAmount + amount, amount);
    setAddOpen(false);
  };

  const handleWithdraw = (value: string) => {
    const amount = parseFloat(value);
    if (isNaN(amount) || amount <= 0) { toast.error("Enter a valid amount"); return; }
    if (amount > goal.currentAmount) { toast.error("Cannot withdraw more than saved!"); return; }
    onUpdateAmount(goal.id, goal.currentAmount - amount, -amount); // negative = refund to wallet
    setWithdrawOpen(false);
  };

  return (
    <>
      <div
        style={{ ...S.goalCard, borderColor: hovered ? "#3A3F58" : "#222635" }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div style={S.goalCardHeader}>
          <div>
            <div style={S.goalName}>
              <Users size={15} color="#60a5fa" />
              {goal.name}
            </div>
            {goal.category && <div style={S.goalCategory}>{goal.category}</div>}
          </div>
          <div style={S.goalActions}>
            <button style={S.iconBtn} onClick={() => onEdit(goal)} title="Edit">
              <Edit size={15} />
            </button>
            <button
              style={{ ...S.iconBtn, color: hovered ? "#f87171" : "#6b7280" }}
              onClick={() => onDelete(goal.id)}
              title="Delete"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        <div style={S.goalAmounts}>
          <span style={S.goalAmountCurrent}>₹{goal.currentAmount.toLocaleString()}</span>
          <span style={S.goalAmountTarget}>/ ₹{goal.targetAmount.toLocaleString()}</span>
        </div>

        <div style={S.goalProgressTrack}>
          <div style={S.goalProgressBar(progress)} />
        </div>

        <div style={S.goalMeta}>
          <span style={{ color: "#4ade80" }}>{progress.toFixed(1)}% complete</span>
          <span style={{ color: "#6b7280" }}>₹{remaining.toLocaleString()} remaining</span>
        </div>

        {goal.deadline && (
          <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>
            Deadline: {new Date(goal.deadline).toLocaleDateString()}
          </div>
        )}

        <div style={S.insightBox(insight.type)}>
          <Sparkles size={13} style={{ marginTop: "1px", flexShrink: 0, opacity: 0.8 }} />
          <span>{insight.emoji} {insight.message}</span>
        </div>

        {goal.currentAmount >= goal.targetAmount ? (
          <button style={S.completeBtn} onClick={() => onComplete(goal)}>🎉 Complete Goal</button>
        ) : (
          <div style={S.goalBtns}>
            <button style={S.addFundsBtn} onClick={() => setAddOpen(true)}>Add Funds</button>
            <button style={S.withdrawBtn} onClick={() => setWithdrawOpen(true)}>Withdraw</button>
          </div>
        )}
      </div>

      <InputDialog
        open={addOpen}
        title="Add Funds"
        description={`Add to "${goal.name}". Remaining: ₹${remaining.toLocaleString()}`}
        placeholder="Enter amount (₹)"
        inputType="number"
        confirmLabel="Add Funds"
        accentColor="emerald"
        onConfirm={handleAdd}
        onCancel={() => setAddOpen(false)}
      />
      <InputDialog
        open={withdrawOpen}
        title="Withdraw Funds"
        description={`Available: ₹${goal.currentAmount.toLocaleString()}`}
        placeholder="Enter amount (₹)"
        inputType="number"
        confirmLabel="Withdraw"
        accentColor="red"
        onConfirm={handleWithdraw}
        onCancel={() => setWithdrawOpen(false)}
      />
    </>
  );
}

export default function App() {
  const [goals, setGoals] = useState<Goal[]>(() => {
    const s = localStorage.getItem("finz-goals");
    return s ? JSON.parse(s) : [];
  });
  const [groupGoals, setGroupGoals] = useState<GroupGoal[]>(() => {
    const s = localStorage.getItem("finz-group-goals");
    return s ? JSON.parse(s) : [];
  });
  const [completedGoals, setCompletedGoals] = useState<CompletedGoal[]>(() => {
    const s = localStorage.getItem("finz-completed-goals");
    return s ? JSON.parse(s) : [];
  });

  useEffect(() => { localStorage.setItem("finz-goals", JSON.stringify(goals)); }, [goals]);
  useEffect(() => { localStorage.setItem("finz-group-goals", JSON.stringify(groupGoals)); }, [groupGoals]);
  useEffect(() => { localStorage.setItem("finz-completed-goals", JSON.stringify(completedGoals)); }, [completedGoals]);

  // Helper: total refunds stored separately (withdrawals return money to wallet)
  const getTotalRefunds = () => {
    try {
      const refunds = JSON.parse(localStorage.getItem("finz-goal-refunds") || "[]");
      return refunds.reduce((sum: number, r: { amount: number }) => sum + r.amount, 0);
    } catch { return 0; }
  };

  const [walletBalance, setWalletBalance] = useState<number>(() => getBalance() + getTotalRefunds());

  // Refresh wallet balance any time goals change (e.g. on mount)
  useEffect(() => {
    setWalletBalance(getBalance() + getTotalRefunds());
  }, [goals]);

  const [activeTab, setActiveTab] = useState<"personal" | "group">("personal");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [editingGroupGoal, setEditingGroupGoal] = useState<GroupGoal | null>(null);

  const stats = useMemo(() => {
    const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0) + groupGoals.reduce((s, g) => s + g.targetAmount, 0);
    const totalSaved = goals.reduce((s, g) => s + g.currentAmount, 0) + groupGoals.reduce((s, g) => s + g.currentAmount, 0);
    const totalGoals = goals.length + groupGoals.length;
    const goalsOnTrack = [...goals, ...groupGoals].filter(g => g.targetAmount > 0 && (g.currentAmount / g.targetAmount) * 100 >= 50).length;
    return { totalTarget, totalSaved, totalGoals, goalsOnTrack, overallProgress: totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0 };
  }, [goals, groupGoals]);

  const handleSaveGoal = (goalData: Omit<Goal, "id"> | Goal) => {
    if ("id" in goalData) {
      setGoals(goals.map(g => g.id === goalData.id ? goalData : g));
    } else {
      setGoals([...goals, { ...goalData, id: Date.now().toString() }]);
    }
    setEditingGoal(null);
  };

  const handleSaveGroupGoal = (goalData: Omit<GroupGoal, "id"> | GroupGoal) => {
    if ("id" in goalData) {
      setGroupGoals(groupGoals.map(g => g.id === goalData.id ? goalData : g));
    } else {
      setGroupGoals([...groupGoals, { ...goalData, id: "g" + Date.now(), members: [] }]);
    }
    setEditingGroupGoal(null);
  };

  const handleCompleteGoal = (goal: Goal) => {
    setGoals(goals.filter(g => g.id !== goal.id));
    setCompletedGoals(prev => [...prev, { id: goal.id, name: goal.name, targetAmount: goal.targetAmount, type: "Personal", completedAt: new Date().toISOString(), category: goal.category }]);
    toast.success("Goal completed! 🎉");
  };

  const handleCompleteGroupGoal = (goal: GroupGoal) => {
    setGroupGoals(groupGoals.filter(g => g.id !== goal.id));
    setCompletedGoals(prev => [...prev, { id: goal.id, name: goal.name, targetAmount: goal.targetAmount, type: "Group", completedAt: new Date().toISOString(), category: goal.category }]);
    toast.success("Group goal completed! 🎉");
  };

  const handleUpdateGroupAmount = (goalId: string, memberId: string, amount: number) => {
    const goal = groupGoals.find(g => g.id === goalId);
    if (!goal) return;
    const updatedMembers = goal.members.map(m => m.id === memberId ? { ...m, contribution: amount } : m);
    const newTotal = updatedMembers.reduce((s, m) => s + m.contribution, 0);
    if (newTotal > goal.targetAmount) { toast.error("Amount exceeds target!"); return; }
    setGroupGoals(groupGoals.map(g => g.id === goalId ? { ...g, members: updatedMembers, currentAmount: newTotal } : g));
  };

  const handleAddMember = (goalId: string, memberName: string) => {
    const target = groupGoals.find(g => g.id === goalId);
    if (!target) return;
    if (target.maxMembers && target.members.length >= target.maxMembers) { toast.error("Member limit reached"); return; }
    setGroupGoals(groupGoals.map(g => g.id === goalId ? { ...g, members: [...g.members, { id: "m" + Date.now(), name: memberName, contribution: 0 }] } : g));
  };

  return (
    <div style={S.page}>
      <Toaster theme="dark" position="top-center" richColors />

      {/* Header */}
      <div style={S.header}>
        <div>
          <div style={S.badge}>
            <span style={S.badgeText}>FINZ</span>
          </div>
          <h1 style={S.h1}>
            Financial <span style={S.h1Accent}>Goals.</span>
          </h1>
          <p style={S.subtitle}>Track your progress toward important milestones</p>
        </div>
        <div style={S.btnRow}>
          <button
            style={S.btnPrimary}
            onClick={() => { setEditingGoal(null); setDialogOpen(true); }}
            onMouseEnter={e => (e.currentTarget.style.background = "#252936")}
            onMouseLeave={e => (e.currentTarget.style.background = "#1C1F2B")}
          >
            <Plus size={15} /> New Goal
          </button>
          <button
            style={S.btnPrimary}
            onClick={() => { setEditingGroupGoal(null); setGroupDialogOpen(true); }}
            onMouseEnter={e => (e.currentTarget.style.background = "#252936")}
            onMouseLeave={e => (e.currentTarget.style.background = "#1C1F2B")}
          >
            <Users size={15} /> Group Goal
          </button>
          <button
            style={S.btnHistory}
            onClick={() => setHistoryDialogOpen(true)}
            onMouseEnter={e => (e.currentTarget.style.background = "#252936")}
            onMouseLeave={e => (e.currentTarget.style.background = "#1C1F2B")}
          >
            <History size={15} /> Past Completed Goals
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ ...S.statsGrid, gridTemplateColumns: "repeat(4, 1fr)" }}>
        <div style={{ ...S.statCard, borderColor: walletBalance < 5000 ? "#ef4444" : walletBalance < 20000 ? "#f59e0b" : "#222635" }}>
          <div style={{ ...S.statLabel, display: "flex", alignItems: "center", gap: "5px" }}>
            <Wallet size={11} /> Wallet Balance
          </div>
          <div style={{ ...S.statValue, color: walletBalance < 5000 ? "#f87171" : walletBalance < 20000 ? "#fbbf24" : "#fff" }}>
            ₹{walletBalance.toLocaleString()}
          </div>
          <div style={{ ...S.statSub, color: walletBalance < 5000 ? "#f87171" : "#6b7280" }}>
            {walletBalance < 5000 ? "Low balance!" : "Available to allocate"}
          </div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>Total Goal Amount</div>
          <div style={S.statValue}>₹{stats.totalTarget.toLocaleString()}</div>
          <div style={{ ...S.statSub, color: "#6b7280" }}>Across {stats.totalGoals} goal{stats.totalGoals !== 1 ? "s" : ""}</div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>Amount Saved</div>
          <div style={S.statValue}>₹{stats.totalSaved.toLocaleString()}</div>
          <div style={{ ...S.statSub, color: "#4ade80" }}>{stats.overallProgress.toFixed(1)}% complete</div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>Goals On Track</div>
          <div style={S.statValue}>{stats.goalsOnTrack}/{stats.totalGoals}</div>
          <div style={{ ...S.statSub, color: "#60a5fa" }}>Keep up the good work!</div>
        </div>
      </div>

      {/* Overall Progress */}
      <div style={S.progressCard}>
        <div style={S.progressTitle}>Overall Progress</div>
        <div style={S.progressTrack}>
          <div style={S.progressBar(stats.overallProgress)} />
        </div>
        <div style={S.progressMeta}>
          <span style={{ color: "#d1d5db" }}>₹{stats.totalSaved.toLocaleString()} saved</span>
          <span style={{ color: "#60a5fa" }}>{stats.overallProgress.toFixed(1)}%</span>
          <span style={{ color: "#d1d5db" }}>₹{stats.totalTarget.toLocaleString()} target</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={S.tabsRow}>
        <button style={S.tab(activeTab === "personal")} onClick={() => setActiveTab("personal")}>
          Personal Goals ({goals.length})
        </button>
        <button style={S.tab(activeTab === "group")} onClick={() => setActiveTab("group")}>
          <Users size={13} /> Group Goals ({groupGoals.length})
        </button>
      </div>

      {/* Goal Cards */}
      {activeTab === "personal" && (
        goals.length === 0 ? (
          <div style={S.emptyState}>
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>🎯</div>
            <p style={{ fontSize: "15px", marginBottom: "4px", color: "#d1d5db" }}>No goals yet</p>
            <p style={{ fontSize: "13px" }}>Start by creating your first financial goal!</p>
            <button style={S.emptyBtn} onClick={() => { setEditingGoal(null); setDialogOpen(true); }}>
              <Plus size={14} /> Create Your First Goal
            </button>
          </div>
        ) : (
          <div style={S.goalsGrid}>
            {goals.map(goal => (
        <GoalCardComponent
                key={goal.id}
                goal={goal}
                walletBalance={walletBalance}
                onEdit={g => { setEditingGoal(g); setDialogOpen(true); }}
                onDelete={id => setGoals(goals.filter(g => g.id !== id))}
                onUpdateAmount={(id, newAmount, delta) => {
                  // delta > 0 = adding (deduct from wallet), delta < 0 = withdrawing (refund to wallet)
                  if (delta > 0) {
                    try {
                      addTransaction(delta, "goal-saving@finz");
                    } catch (e: any) {
                      toast.error(e.message);
                      return;
                    }
                  } else if (delta < 0) {
                    // Refund: create a negative-amount entry isn't ideal;
                    // instead we store a refund in localStorage separately
                    const refunds = JSON.parse(localStorage.getItem("finz-goal-refunds") || "[]");
                    refunds.push({ amount: Math.abs(delta), timestamp: new Date().toISOString() });
                    localStorage.setItem("finz-goal-refunds", JSON.stringify(refunds));
                  }
                  setGoals(goals.map(g => g.id === id ? { ...g, currentAmount: newAmount } : g));
                  setWalletBalance(getBalance() + getTotalRefunds());
                }}
                onComplete={handleCompleteGoal}
              />
            ))}
          </div>
        )
      )}

      {activeTab === "group" && (
        groupGoals.length === 0 ? (
          <div style={S.emptyState}>
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>👥</div>
            <p style={{ fontSize: "15px", marginBottom: "4px", color: "#d1d5db" }}>No group goals yet</p>
            <p style={{ fontSize: "13px" }}>Create one and save together with friends!</p>
            <button style={S.emptyBtn} onClick={() => { setEditingGroupGoal(null); setGroupDialogOpen(true); }}>
              <Plus size={14} /> Create Group Goal
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px" }}>
            {groupGoals.map(goal => (
              <GroupGoalCard
                key={goal.id}
                goal={goal}
                onEdit={g => { setEditingGroupGoal(g); setGroupDialogOpen(true); }}
                onDelete={id => setGroupGoals(groupGoals.filter(g => g.id !== id))}
                onUpdateAmount={handleUpdateGroupAmount}
                onAddMember={handleAddMember}
                onComplete={handleCompleteGroupGoal}
              />
            ))}
          </div>
        )
      )}

      {/* Dialogs */}
      <GoalDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSaveGoal}
        editingGoal={editingGoal}
      />
      <GroupGoalDialog
        open={groupDialogOpen}
        onOpenChange={setGroupDialogOpen}
        onSave={handleSaveGroupGoal}
        editingGoal={editingGroupGoal}
      />
      <CompletedGoalsDialog
        open={historyDialogOpen}
        onOpenChange={setHistoryDialogOpen}
        completedGoals={completedGoals}
      />
    </div>
  );
}