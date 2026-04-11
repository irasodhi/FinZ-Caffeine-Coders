import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { GroupGoal } from "./GroupGoalCard";
import { InsightDialog } from "./InsightDialog";
import { Smartphone, Plane, Heart, Home, GraduationCap, MoreHorizontal } from "lucide-react";

interface GroupGoalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (goal: Omit<GroupGoal, "id"> | GroupGoal) => void;
  editingGoal?: GroupGoal | null;
}

const categories = [
  { id: "phone", name: "Phone", icon: Smartphone },
  { id: "trip", name: "Trip", icon: Plane },
  { id: "emergency", name: "Emergency", icon: Heart },
  { id: "home", name: "Home", icon: Home },
  { id: "education", name: "Education", icon: GraduationCap },
  { id: "other", name: "Other", icon: MoreHorizontal },
];

export function GroupGoalDialog({ open, onOpenChange, onSave, editingGoal }: GroupGoalDialogProps) {
  const [name, setName] = useState(editingGoal?.name || "");
  const [targetAmount, setTargetAmount] = useState(editingGoal?.targetAmount.toString() || "");
  const [category, setCategory] = useState(editingGoal?.category || "");
  const [deadline, setDeadline] = useState(editingGoal?.deadline || "");
  const [monthlyContribution, setMonthlyContribution] = useState(editingGoal?.monthlyContribution?.toString() || "");
  const [numberOfMembers, setNumberOfMembers] = useState(editingGoal ? (editingGoal.maxMembers || Math.max(2, editingGoal.members.length)).toString() : "2");
  const [showInsightDialog, setShowInsightDialog] = useState(false);
  const [insightData, setInsightData] = useState<{
    monthlyContribution: number;
    monthsNeeded: number;
    completionDate: Date;
    targetAmount: number;
    numberOfMembers?: number;
  } | null>(null);

  const calculateInsight = () => {
    if (!category) {
      toast.error("Please choose a category icon");
      return;
    }
    if (!name || !targetAmount) {
      toast.error("first fill all the required fields");
      return;
    }

    const target = parseFloat(targetAmount);
    const current = editingGoal?.currentAmount || 0;
    const remaining = target - current;

    if (deadline && !monthlyContribution) {
      const deadlineDate = new Date(deadline);
      const today = new Date();
      if (deadlineDate <= today) {
        toast.error("Deadline must be in the future!");
        return;
      }
      let monthsNeeded = (deadlineDate.getFullYear() - today.getFullYear()) * 12 + (deadlineDate.getMonth() - today.getMonth());
      if (monthsNeeded <= 0) monthsNeeded = 1;

      const monthly = remaining / monthsNeeded;

      setInsightData({
        monthlyContribution: monthly,
        monthsNeeded,
        completionDate: deadlineDate,
        targetAmount: target,
        numberOfMembers: parseInt(numberOfMembers) || 1,
      });
      setShowInsightDialog(true);
      return;
    }

    if (!monthlyContribution) {
      toast.error("first fill all the required fields");
      return;
    }

    const monthly = parseFloat(monthlyContribution);
    if (monthly <= 0) {
      toast.error("negative values not allowed");
      return;
    }

    if (deadline) {
      toast.error("Leave deadline empty to calculate it, or leave monthly contribution empty to calculate required savings!");
      return;
    }

    const monthsNeeded = Math.ceil(remaining / monthly);

    if (monthsNeeded > 0) {
      const completionDate = new Date();
      completionDate.setMonth(completionDate.getMonth() + monthsNeeded);

      setInsightData({
        monthlyContribution: monthly,
        monthsNeeded,
        completionDate,
        targetAmount: target,
        numberOfMembers: parseInt(numberOfMembers) || 1,
      });
      setShowInsightDialog(true);
    }
  };

  const handleSave = () => {
    if (!category) {
      toast.error("Please choose a category icon");
      return;
    }
    if (!name || !targetAmount) {
      toast.error("first fill all the required fields");
      return;
    }
    if (monthlyContribution && parseFloat(monthlyContribution) <= 0) {
      toast.error("not allowed");
      return;
    }

    const goalData = {
      ...(editingGoal && { id: editingGoal.id }),
      name,
      targetAmount: parseFloat(targetAmount),
      currentAmount: editingGoal?.currentAmount || 0,
      category,
      deadline,
      members: editingGoal?.members || [],
      monthlyContribution: monthlyContribution ? parseFloat(monthlyContribution) : undefined,
      maxMembers: parseInt(numberOfMembers) || 2,
    };

    onSave(goalData as GroupGoal);
    handleClose();
  };

  const handleClose = () => {
    setName("");
    setTargetAmount("");
    setCategory("");
    setDeadline("");
    setMonthlyContribution("");
    setShowInsightDialog(false);
    setInsightData(null);
    onOpenChange(false);
  };

  // Update state when editingGoal changes
  if (open && editingGoal && name !== editingGoal.name) {
    setName(editingGoal.name);
    setTargetAmount(editingGoal.targetAmount.toString());
    setCategory(editingGoal.category || "");
    setDeadline(editingGoal.deadline || "");
    setMonthlyContribution(editingGoal.monthlyContribution?.toString() || "");
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-[#161822]/90 backdrop-blur-xl border-[#222635] text-white max-h-[90vh] overflow-y-auto shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <DialogHeader>
          <DialogTitle>{editingGoal ? "Edit Group Goal" : "Create Group Goal"}</DialogTitle>
          <DialogDescription>
            {editingGoal ? "Make changes to your existing group goal." : "Create a new group goal to save money together."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Choose Icon</Label>
            <div className="grid grid-cols-3 gap-3">
              {categories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.name)}
                    className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${
                      category === cat.name
                        ? "bg-pink-500/10 border-pink-500/40 text-pink-400"
                        : "bg-[#10121C] border-[#222635] text-gray-400 hover:border-[#3A3F58]"
                      }`}
                  >
                    <Icon className="w-6 h-6" />
                    <span className="text-xs">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Goal Name</Label>
            <Input
              id="name"
              placeholder="e.g., Group Trip to Goa"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-[#10121C] border-[#222635] text-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="target">Target Amount (₹)</Label>
            <Input
              id="target"
              type="number"
              placeholder="50000"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="bg-[#10121C] border-[#222635] text-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="members">Number of Members</Label>
            <Input
              id="members"
              type="number"
              placeholder="2"
              value={numberOfMembers}
              onChange={(e) => setNumberOfMembers(e.target.value)}
              className="bg-[#10121C] border-[#222635] text-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="deadline">Deadline (Optional)</Label>
            <Input
              id="deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="bg-[#10121C] border-[#222635] text-white [color-scheme:dark]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="monthlyContribution">Combined Monthly Contribution (₹)</Label>
            <Input
              id="monthlyContribution"
              type="number"
              placeholder="5000"
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(e.target.value)}
              className="bg-[#10121C] border-[#222635] text-white"
            />
          </div>

          {showInsightDialog && insightData && (
            <InsightDialog
              open={showInsightDialog}
              onOpenChange={setShowInsightDialog}
              monthlyContribution={insightData.monthlyContribution}
              monthsNeeded={insightData.monthsNeeded}
              completionDate={insightData.completionDate}
              targetAmount={insightData.targetAmount}
              isGroup={true}
              numberOfMembers={insightData.numberOfMembers}
            />
          )}

          <Button
            variant="outline"
            onClick={calculateInsight}
            className="w-full bg-pink-500/5 border border-pink-500/20 text-pink-400 hover:bg-pink-500/10 hover:text-pink-300"
          >
            Calculate Insight
          </Button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} className="bg-[#10121C] border-[#222635] text-gray-400 hover:bg-[#1A1D2D] hover:text-white">
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 border border-pink-500/50">
            {editingGoal ? "Update Goal" : "Create Goal"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}