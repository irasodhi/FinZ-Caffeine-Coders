import { useState, useMemo, useEffect } from "react";
import { Toaster, toast } from "sonner";
import { Plus, Users, History } from "lucide-react";
import { Button } from "./components/ui/button";
import { StatCard } from "./components/StatCard";
import { GoalCard, Goal } from "./components/GoalCard";
import { GoalDialog } from "./components/GoalDialog";
import { GroupGoalCard, GroupGoal, GroupGoalMember } from "./components/GroupGoalCard";
import { GroupGoalDialog } from "./components/GroupGoalDialog";
import { CompletedGoalsDialog, CompletedGoal } from "./components/CompletedGoalsDialog";
import { Progress } from "./components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./components/ui/tabs";

export default function App() {
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem("finz-goals");
    return saved ? JSON.parse(saved) : [];
  });

  const [groupGoals, setGroupGoals] = useState<GroupGoal[]>(() => {
    const saved = localStorage.getItem("finz-group-goals");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("finz-goals", JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem("finz-group-goals", JSON.stringify(groupGoals));
  }, [groupGoals]);

  const [completedGoals, setCompletedGoals] = useState<CompletedGoal[]>(() => {
    const saved = localStorage.getItem("finz-completed-goals");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("finz-completed-goals", JSON.stringify(completedGoals));
  }, [completedGoals]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [editingGroupGoal, setEditingGroupGoal] = useState<GroupGoal | null>(null);

  // Calculate live statistics
  const stats = useMemo(() => {
    const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0) +
      groupGoals.reduce((sum, goal) => sum + goal.targetAmount, 0);
    const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0) +
      groupGoals.reduce((sum, goal) => sum + goal.currentAmount, 0);
    const totalGoalsCount = goals.length + groupGoals.length;
    const goalsOnTrack = [...goals, ...groupGoals].filter((goal) => {
      const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
      return progress >= 50;
    }).length;

    return {
      totalTarget,
      totalSaved,
      goalsOnTrack,
      totalGoals: totalGoalsCount,
      overallProgress: totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0,
    };
  }, [goals, groupGoals]);

  const handleSaveGoal = (goalData: Omit<Goal, "id"> | Goal) => {
    if ("id" in goalData) {
      setGoals(goals.map((g) => (g.id === goalData.id ? goalData : g)));
    } else {
      const newGoal: Goal = {
        ...goalData,
        id: Date.now().toString(),
      };
      setGoals([...goals, newGoal]);
    }
    setEditingGoal(null);
  };

  const handleSaveGroupGoal = (goalData: Omit<GroupGoal, "id"> | GroupGoal) => {
    if ("id" in goalData) {
      setGroupGoals(groupGoals.map((g) => (g.id === goalData.id ? goalData : g)));
    } else {
      const newGoal: GroupGoal = {
        ...goalData,
        id: "g" + Date.now().toString(),
        members: [],
      };
      setGroupGoals([...groupGoals, newGoal]);
    }
    setEditingGroupGoal(null);
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setDialogOpen(true);
  };

  const handleEditGroupGoal = (goal: GroupGoal) => {
    setEditingGroupGoal(goal);
    setGroupDialogOpen(true);
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(goals.filter((g) => g.id !== id));
  };

  const handleDeleteGroupGoal = (id: string) => {
    setGroupGoals(groupGoals.filter((g) => g.id !== id));
  };

  const handleCompleteGoal = (goal: Goal) => {
    setCompletedGoals(prev => [...prev, {
      id: goal.id,
      name: goal.name,
      targetAmount: goal.targetAmount,
      type: "Personal",
      completedAt: new Date().toISOString(),
      category: goal.category
    }]);
    setGoals(goals.filter((g) => g.id !== goal.id));
    toast.success("Goal completed and added to history!");
  };

  const handleCompleteGroupGoal = (goal: GroupGoal) => {
    setCompletedGoals(prev => [...prev, {
      id: goal.id,
      name: goal.name,
      targetAmount: goal.targetAmount,
      type: "Group",
      completedAt: new Date().toISOString(),
      category: goal.category
    }]);
    setGroupGoals(groupGoals.filter((g) => g.id !== goal.id));
    toast.success("Group goal completed and added to history!");
  };

  const handleUpdateAmount = (id: string, amount: number) => {
    setGoals(goals.map((g) => (g.id === id ? { ...g, currentAmount: amount } : g)));
  };

  const handleUpdateGroupAmount = (goalId: string, memberId: string, amount: number) => {
    const goal = groupGoals.find((g) => g.id === goalId);
    if (!goal) return;

    const updatedMembers = goal.members.map((m) =>
      m.id === memberId ? { ...m, contribution: amount } : m
    );
    const newTotal = updatedMembers.reduce((sum, m) => sum + m.contribution, 0);

    if (newTotal > goal.targetAmount) {
      toast.error("Amount exceeds target goal!");
      return;
    }

    setGroupGoals(groupGoals.map((g) => {
      if (g.id === goalId) {
        return { ...g, members: updatedMembers, currentAmount: newTotal };
      }
      return g;
    }));
  };

  const handleAddMember = (goalId: string, memberName: string) => {
    const targetGoal = groupGoals.find((g) => g.id === goalId);
    if (!targetGoal) return;

    if (targetGoal.maxMembers && targetGoal.members.length >= targetGoal.maxMembers) {
      toast.error("Member limit reached");
      return;
    }

    setGroupGoals(groupGoals.map((goal) => {
      if (goal.id === goalId) {
        const newMember: GroupGoalMember = {
          id: "m" + Date.now().toString(),
          name: memberName,
          contribution: 0,
        };
        return { ...goal, members: [...goal.members, newMember] };
      }
      return goal;
    }));
  };

  const handleNewGoal = () => {
    setEditingGoal(null);
    setDialogOpen(true);
  };

  const handleNewGroupGoal = () => {
    setEditingGroupGoal(null);
    setGroupDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0F111A] text-white relative overflow-hidden select-none">
      <Toaster
        theme="dark"
        position="top-center"
        richColors
        toastOptions={{
          style: {
            background: "#161822",
            border: "1px solid #222635",
            color: "#fff",
            borderRadius: "12px",
            fontSize: "14px",
            padding: "12px 16px",
          },
          className: "font-medium",
        }}
      />

      {/* Content */}
      <div className="relative z-10 px-6 py-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="inline-block px-3 py-1 bg-[#1C1F2B] border border-[#2A2E3E] rounded-md mb-3">
              <span className="text-sm font-black bg-gradient-to-r from-[#60a5fa] to-[#6366f1] text-transparent bg-clip-text uppercase tracking-[0.2em]">FINZ</span>
            </div>
            <h1 className="text-5xl font-bold flex items-baseline gap-2 text-white mb-2">
              Financial <span className="text-[#6366f1] italic font-serif">Goals.</span>
            </h1>
            <p className="text-gray-400">Track your progress toward important milestones</p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={handleNewGoal}
              className="bg-[#1C1F2B] hover:bg-[#2A2E3E] border border-[#2A2E3E] text-white shadow-sm transition-colors rounded-md h-9 text-sm"
            >
              <Plus className="w-5 h-5 mr-2 text-emerald-400" />
              New Goal
            </Button>
            <Button
              onClick={handleNewGroupGoal}
              className="bg-[#1C1F2B] hover:bg-[#2A2E3E] border border-[#2A2E3E] text-white shadow-sm transition-colors rounded-md h-9 text-sm"
            >
              <Users className="w-5 h-5 mr-2 text-blue-400" />
              Group Goal
            </Button>
            <Button
              onClick={() => setHistoryDialogOpen(true)}
              className="bg-[#1C1F2B] hover:bg-[#2A2E3E] border border-[#2A2E3E] text-white shadow-sm transition-colors rounded-md h-9 text-sm"
            >
              <History className="w-5 h-5 mr-2 text-amber-400" />
              Past Completed Goals
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatCard
            title="Total Goal Amount"
            value={`₹${stats.totalTarget.toLocaleString()}`}
            subtitle={`Across ${stats.totalGoals} goal${stats.totalGoals !== 1 ? "s" : ""}`}
            subtitleColor="text-gray-400"
          />
          <StatCard
            title="Amount Saved"
            value={`₹${stats.totalSaved.toLocaleString()}`}
            subtitle={`${stats.overallProgress.toFixed(1)}% complete`}
            subtitleColor="text-[#4ade80]"
          />
          <StatCard
            title="Goals On Track"
            value={`${stats.goalsOnTrack}/${stats.totalGoals}`}
            subtitle="Keep up the good work!"
            subtitleColor="text-[#60a5fa]"
          />
        </div>

        {/* Overall Progress */}
        <div className="bg-[#161822] rounded-xl p-6 mb-8 border border-[#222635]">
          <h2 className="text-xl font-bold text-white mb-4">Overall Progress</h2>
          <div className="relative">
            <Progress value={stats.overallProgress} className="h-4 mb-3 bg-[#1A1C28] [&>div]:bg-[#60a5fa] rounded-full" />
            <div className="flex justify-between text-sm">
              <span className="text-gray-200 font-semibold">
                ₹{stats.totalSaved.toLocaleString()} saved
              </span>
              <span className="text-[#60a5fa] font-semibold">
                {stats.overallProgress.toFixed(1)}%
              </span>
              <span className="text-gray-200 font-semibold">
                ₹{stats.totalTarget.toLocaleString()} target
              </span>
            </div>
          </div>
        </div>

        {/* Goals Tabs */}
        <Tabs defaultValue="personal" className="w-full">
          <TabsList className="bg-[#10121C] border border-[#1C1F2B] mb-6 p-1 rounded-lg">
            <TabsTrigger value="personal" className="data-[state=active]:bg-[#1C1F2B] data-[state=active]:text-white text-gray-400 rounded-md px-4 py-1.5 text-sm font-medium transition-colors shadow-none">
              Personal Goals ({goals.length})
            </TabsTrigger>
            <TabsTrigger value="group" className="data-[state=active]:bg-[#1C1F2B] data-[state=active]:text-white text-gray-400 rounded-md px-4 py-1.5 text-sm font-medium transition-colors shadow-none">
              <Users className="w-4 h-4 mr-2" />
              Group Goals ({groupGoals.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="personal">
            {goals.length === 0 ? (
              <div className="bg-[#161822] rounded-xl p-12 text-center border border-[#222635]">
                <p className="text-gray-400 text-lg mb-4">No goals yet. Start by creating your first goal!</p>
                <Button
                  onClick={handleNewGoal}
                  className="bg-[#1C1F2B] hover:bg-[#2A2E3E] border border-[#2A2E3E] text-white shadow-sm transition-colors rounded-md"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create Your First Goal
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {goals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onEdit={handleEditGoal}
                    onDelete={handleDeleteGoal}
                    onUpdateAmount={handleUpdateAmount}
                    onComplete={handleCompleteGoal}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="group">
            {groupGoals.length === 0 ? (
              <div className="bg-[#161822] rounded-xl p-12 text-center border border-[#222635]">
                <p className="text-gray-400 text-lg mb-4">No group goals yet. Create one with your friends!</p>
                <Button
                  onClick={handleNewGroupGoal}
                  className="bg-[#1C1F2B] hover:bg-[#2A2E3E] border border-[#2A2E3E] text-white shadow-sm transition-colors rounded-md"
                >
                  <Users className="w-5 h-5 mr-2" />
                  Create Group Goal
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groupGoals.map((goal) => (
                  <GroupGoalCard
                    key={goal.id}
                    goal={goal}
                    onEdit={handleEditGroupGoal}
                    onDelete={handleDeleteGroupGoal}
                    onUpdateAmount={handleUpdateGroupAmount}
                    onAddMember={handleAddMember}
                    onComplete={handleCompleteGroupGoal}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Goal Dialog */}
      <GoalDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSaveGoal}
        editingGoal={editingGoal}
      />

      {/* Group Goal Dialog */}
      <GroupGoalDialog
        open={groupDialogOpen}
        onOpenChange={setGroupDialogOpen}
        onSave={handleSaveGroupGoal}
        editingGoal={editingGroupGoal}
      />

      {/* History Dialog */}
      <CompletedGoalsDialog
        open={historyDialogOpen}
        onOpenChange={setHistoryDialogOpen}
        completedGoals={completedGoals}
      />
    </div>
  );
}