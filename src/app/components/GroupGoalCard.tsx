import { useState } from "react";
import { Trash2, Edit, Users, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { InputDialog } from "./InputDialog";
import { getGoalInsight } from "../utils/goalAdvisor";

export interface GroupGoalMember {
  id: string;
  name: string;
  contribution: number;
  avatar?: string;
}

export interface GroupGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  category?: string;
  deadline?: string;
  members: GroupGoalMember[];
  monthlyContribution?: number;
  maxMembers?: number;
}

interface GroupGoalCardProps {
  goal: GroupGoal;
  onEdit: (goal: GroupGoal) => void;
  onDelete: (id: string) => void;
  onUpdateAmount: (id: string, memberId: string, amount: number) => void;
  onAddMember: (goalId: string, name: string) => void;
  onComplete: (goal: GroupGoal) => void;
}

const insightBg: Record<string, string> = {
  success: "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300",
  warning: "bg-amber-500/10 border border-amber-500/20 text-amber-300",
  encourage: "bg-blue-500/10 border border-blue-500/20 text-blue-300",
  danger: "bg-red-500/10 border border-red-500/20 text-red-300",
  tip: "bg-[#1A1C28] border border-[#2A2E3E] text-slate-400",
};

export function GroupGoalCard({ goal, onEdit, onDelete, onUpdateAmount, onAddMember, onComplete }: GroupGoalCardProps) {
  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const remaining = goal.targetAmount - goal.currentAmount;
  const insight = getGoalInsight(goal);

  // Dialog state: which member is active + which dialog type
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [activeDialog, setActiveDialog] = useState<{ type: "add" | "edit"; member: GroupGoalMember } | null>(null);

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

  const handleAddAmount = (value: string) => {
    if (!activeDialog) return;
    const amount = parseFloat(value);
    if (isNaN(amount) || amount <= 0) { toast.error("Please enter a valid amount."); return; }
    onUpdateAmount(goal.id, activeDialog.member.id, activeDialog.member.contribution + amount);
    setActiveDialog(null);
  };

  const handleEditAmount = (value: string) => {
    if (!activeDialog) return;
    const amount = parseFloat(value);
    if (isNaN(amount) || amount < 0) { toast.error("Please enter a valid amount."); return; }
    onUpdateAmount(goal.id, activeDialog.member.id, amount);
    setActiveDialog(null);
  };

  const handleAddMember = (name: string) => {
    onAddMember(goal.id, name);
    setAddMemberOpen(false);
  };

  return (
    <>
      <div className="bg-[#161822] rounded-xl p-5 border border-[#222635] hover:border-[#3A3F58] transition-colors">
        <div className="flex justify-between items-start mb-3">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Users className="w-4 h-4 text-[#60a5fa]" />
              <h3 className="text-lg font-semibold text-white">{goal.name}</h3>
            </div>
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

          <Progress value={progress} className="h-3" />

          <div className="flex justify-between text-sm">
            <span className="text-[#60a5fa]">{progress.toFixed(1)}% complete</span>
            <span className="text-slate-400">₹{remaining.toLocaleString()} remaining</span>
          </div>

          {goal.deadline && (
            <div className="text-sm text-slate-400">Deadline: {new Date(goal.deadline).toLocaleDateString()}</div>
          )}

          {requiredMonthly !== null && (
            <div className="text-sm text-slate-400">
              {goal.monthlyContribution ? "Combined Monthly" : "Required Combined Monthly"}: ₹{Math.ceil(requiredMonthly).toLocaleString()}
            </div>
          )}

          {/* AI Advisor */}
          <div className={`rounded-lg px-3 py-2.5 flex items-start gap-2 text-[13px] leading-snug ${insightBg[insight.type] ?? insightBg.tip}`}>
            <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-80" />
            <span><span className="mr-1">{insight.emoji}</span>{insight.message}</span>
          </div>

          {/* Members Section */}
          <div className="border-t border-slate-700 pt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-white">Members ({goal.members.length})</h4>
              <Button
                variant="ghost" size="sm"
                onClick={() => setAddMemberOpen(true)}
                className="text-[#60a5fa] hover:text-blue-300 text-xs"
              >
                <Plus className="w-3 h-3 mr-1" />
                Add Member
              </Button>
            </div>
            <div className="space-y-3">
              {goal.members.map((member) => {
                const memberTarget = goal.maxMembers
                  ? goal.targetAmount / goal.maxMembers
                  : goal.targetAmount / Math.max(1, goal.members.length);
                const memberProgress = Math.min((member.contribution / memberTarget) * 100, 100);

                return (
                  <div key={member.id} className="flex flex-col bg-slate-800/50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[#1C1F2B] border border-[#2A2E3E] flex items-center justify-center text-[#60a5fa] text-sm font-semibold">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm text-white">{member.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-blue-400">₹{member.contribution.toLocaleString()}</span>
                        <Button
                          variant="ghost" size="sm"
                          onClick={() => setActiveDialog({ type: "add", member })}
                          className="text-xs text-blue-400 hover:text-blue-300 h-6 px-2"
                        >
                          Add
                        </Button>
                        <Button
                          variant="ghost" size="sm"
                          onClick={() => setActiveDialog({ type: "edit", member })}
                          className="text-xs text-gray-400 hover:text-gray-300 h-6 px-2"
                        >
                          Edit
                        </Button>
                      </div>
                    </div>
                    <Progress value={memberProgress} className="h-1.5 mb-1 bg-slate-700/50" />
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>{memberProgress.toFixed(1)}% of share</span>
                      <span>Target: ₹{memberTarget.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {goal.currentAmount >= goal.targetAmount && (
            <div className="pt-3">
              <Button
                onClick={() => onComplete(goal)}
                className="w-full bg-[#60a5fa] hover:bg-blue-500 text-white font-bold tracking-wide shadow-[0_0_15px_rgba(96,165,250,0.3)] transition-all"
              >
                🎉 Complete Goal
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Add Member Dialog */}
      <InputDialog
        open={addMemberOpen}
        title="Add Member"
        description={`Add a new member to "${goal.name}"`}
        placeholder="Enter member name"
        inputType="text"
        confirmLabel="Add Member"
        accentColor="blue"
        onConfirm={handleAddMember}
        onCancel={() => setAddMemberOpen(false)}
      />

      {/* Add Amount Dialog */}
      <InputDialog
        open={activeDialog?.type === "add"}
        title={`Add for ${activeDialog?.member.name}`}
        description={`Add to ${activeDialog?.member.name}'s contribution`}
        placeholder="Enter amount (₹)"
        inputType="number"
        confirmLabel="Add"
        accentColor="blue"
        onConfirm={handleAddAmount}
        onCancel={() => setActiveDialog(null)}
      />

      {/* Edit Amount Dialog */}
      <InputDialog
        open={activeDialog?.type === "edit"}
        title={`Edit ${activeDialog?.member.name}'s contribution`}
        description="Set the total contribution amount"
        placeholder="Enter total (₹)"
        defaultValue={activeDialog?.member.contribution.toString() ?? ""}
        inputType="number"
        confirmLabel="Save"
        accentColor="amber"
        onConfirm={handleEditAmount}
        onCancel={() => setActiveDialog(null)}
      />
    </>
  );
}