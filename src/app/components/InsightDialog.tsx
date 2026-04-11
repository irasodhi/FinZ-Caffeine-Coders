import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from "./ui/alert-dialog";
import { TrendingUp, Calendar, DollarSign } from "lucide-react";

interface InsightDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  monthlyContribution: number;
  monthsNeeded: number;
  completionDate: Date;
  targetAmount: number;
  isGroup?: boolean;
  numberOfMembers?: number;
}

export function InsightDialog({
  open,
  onOpenChange,
  monthlyContribution,
  monthsNeeded,
  completionDate,
  targetAmount,
  isGroup = false,
  numberOfMembers,
}: InsightDialogProps) {
  const years = Math.floor(monthsNeeded / 12);
  const months = monthsNeeded % 12;

  let timeString = "";
  if (years > 0) {
    timeString = `${years} year${years > 1 ? "s" : ""}`;
    if (months > 0) {
      timeString += ` and ${months} month${months > 1 ? "s" : ""}`;
    }
  } else {
    timeString = `${months} month${months > 1 ? "s" : ""}`;
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-[#161822]/90 backdrop-blur-xl border-[#222635] text-white max-w-md shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-pink-500 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <AlertDialogTitle className="text-2xl">
              {isGroup ? "Group Goal Insight" : "Goal Insight"}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-slate-300 text-base">
            Here's a projection based on your {isGroup ? "combined" : ""} monthly contribution
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 py-4">
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
            <div className="flex items-start gap-3">
              <DollarSign className="w-5 h-5 text-blue-400 mt-1" />
              <div>
                <div className="text-sm text-slate-400 mb-1">
                  {isGroup ? "Combined Monthly Contribution" : "Monthly Contribution"}
                </div>
                <div className="text-2xl font-bold text-white">
                  ₹{Math.ceil(monthlyContribution).toLocaleString()}
                </div>
                {isGroup && numberOfMembers && numberOfMembers > 1 ? (
                  <div className="text-sm text-pink-400 mt-1">
                    ≈ ₹{Math.ceil(monthlyContribution / numberOfMembers).toLocaleString()} per member
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-pink-400 mt-1" />
              <div className="flex-1">
                <div className="text-sm text-slate-400 mb-1">Time to Complete</div>
                <div className="text-2xl font-bold text-white mb-2">{timeString}</div>
                <div className="text-sm text-slate-400">
                  Expected completion: {completionDate.toLocaleDateString("en-IN", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-500/10 to-pink-500/10 rounded-xl p-4 border border-blue-500/20">
            <div className="text-sm text-slate-300">
              💡 <span className="font-semibold">Pro Tip:</span> Stay consistent with your{" "}
              {isGroup ? "group's" : ""} monthly contributions to reach your goal of{" "}
              <span className="text-blue-400 font-semibold">₹{targetAmount.toLocaleString()}</span>{" "}
              on time!
            </div>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogAction className="bg-gradient-to-r from-blue-500 to-pink-500 hover:from-blue-600 hover:to-pink-600 text-white border-0">
            Got it!
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
