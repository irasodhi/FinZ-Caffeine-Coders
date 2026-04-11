import { useState } from "react";
import { motion } from "framer-motion";
import { Trash2, Edit, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { InputDialog } from "./InputDialog";
import { getGoalInsight } from "../utils/goalAdvisor";

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  category?: string;
  deadline?: string;
  monthlyContribution?: number;
}

interface GoalCardProps {
  goal: Goal;
  onEdit: (goal: Goal) => void;
  onDelete: (id: string) => void;
  onUpdateAmount: (id: string, amount: number) => void;
  onComplete: (goal: Goal) => void;
}

const insightBg: Record<string, string> = {
  success: "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300",
  warning: "bg-amber-500/10 border border-amber-500/20 text-amber-300",
  encourage: "bg-blue-500/10 border border-blue-500/20 text-blue-300",
  danger: "bg-red-500/10 border border-red-500/20 text-red-300",
  tip: "bg-[#1A1C28] border border-[#2A2E3E] text-slate-400",
};

export function GoalCard({ goal, onEdit, onDelete, onUpdateAmount, onComplete }: GoalCardProps) {
  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const remaining = goal.targetAmount - goal.currentAmount;
  const insight = getGoalInsight(goal);

  const [addOpen, setAddOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const getRequiredMonthly = () => {
    if (goal.monthlyContribution) return goal.monthlyContribution;
    if (goal.deadline) {
      const deadlineDate = new Date(goal.deadline);
      const today = new Date();
      let months = (deadlineDate.getFullYear() - today.getFullYear()) * 12 + (deadlineDate.getMonth() - today.getMonth());
      if (months <= 0) months = 1;
      return remaining > 0 ? remaining / months : 0;
    }
    return null;
  };
  const requiredMonthly = getRequiredMonthly();

  const handleAdd = (value: string) => {
    const amount = parseFloat(value);
    if (isNaN(amount) || amount <= 0) { toast.error("Please enter a valid amount."); return; }
    if (goal.currentAmount + amount > goal.targetAmount) {
      toast.error("Cannot add more than the target amount!");
    } else {
      onUpdateAmount(goal.id, goal.currentAmount + amount);
      setAddOpen(false);
    }
  };

  const handleWithdraw = (value: string) => {
    const amount = parseFloat(value);
    if (isNaN(amount) || amount <= 0) { toast.error("Please enter a valid amount."); return; }
    if (amount > goal.currentAmount) {
      toast.error("Cannot withdraw more than the saved amount!");
    } else {
      onUpdateAmount(goal.id, goal.currentAmount - amount);
      setWithdrawOpen(false);
    }
  };

  return (
    <>
      <motion.div 
        whileHover={{ y: -4 }}
        className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-indigo-500/30 transition-all shadow-lg"
      >
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="text-lg font-semibold text-white mb-0.5">{goal.name}</h3>
            {goal.category && <span className="text-sm text-slate-400">{goal.category}</span>}
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => onEdit(goal)} className="text-slate-400 hover:text-white">
              <Edit className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onDelete(goal.id)} className="text-slate-400 hover:text-red-400">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between text-xl font-bold">
            <span className="text-white">₹{goal.currentAmount.toLocaleString()}</span>
            <span className="text-slate-400">/ ₹{goal.targetAmount.toLocaleString()}</span>
          </div>

          <Progress value={progress} className="h-3 bg-[#1A1C28] [&>div]:bg-emerald-500" />

          <div className="flex justify-between text-sm">
            <span className="text-emerald-400">{progress.toFixed(1)}% complete</span>
            <span className="text-slate-400">₹{remaining.toLocaleString()} remaining</span>
          </div>

          {goal.deadline && (
            <div className="text-sm text-slate-400">Deadline: {new Date(goal.deadline).toLocaleDateString()}</div>
          )}

          {requiredMonthly !== null && (
            <div className="text-sm text-slate-400">
              {goal.monthlyContribution ? "Monthly Contribution" : "Required Monthly"}: ₹{Math.ceil(requiredMonthly).toLocaleString()}
            </div>
          )}

          {/* AI Insight */}
          <div className={`rounded-lg px-3 py-2.5 flex items-start gap-2 text-[13px] leading-snug ${insightBg[insight.type] ?? insightBg.tip}`}>
            <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-80" />
            <span><span className="mr-1">{insight.emoji}</span>{insight.message}</span>
          </div>

          {goal.currentAmount >= goal.targetAmount ? (
            <div className="pt-2">
              <Button onClick={() => onComplete(goal)} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold tracking-wide shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all">
                🎉 Complete Goal
              </Button>
            </div>
          ) : (
            <div className="flex gap-2 pt-2">
              <Button
                variant="outline" size="sm"
                onClick={() => setAddOpen(true)}
                className="flex-1 bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20"
              >
                Add Funds
              </Button>
              <Button
                variant="outline" size="sm"
                onClick={() => setWithdrawOpen(true)}
                className="flex-1 bg-[#10121C] border-[#222635] text-gray-400 hover:bg-[#1A1D2D]"
              >
                Withdraw
              </Button>
            </div>
          )}
        </div>
      </motion.div>

      <InputDialog
        open={addOpen}
        title="Add Funds"
        description={`How much would you like to add to "${goal.name}"? Remaining: ₹${remaining.toLocaleString()}`}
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
        description={`How much would you like to withdraw? Available: ₹${goal.currentAmount.toLocaleString()}`}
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