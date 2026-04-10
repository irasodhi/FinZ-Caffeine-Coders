import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./ui/dialog";
import { Button } from "./ui/button";
import { History, Trophy, Users, User } from "lucide-react";

export interface CompletedGoal {
  id: string;
  name: string;
  targetAmount: number;
  type: "Personal" | "Group";
  completedAt: string;
  category?: string;
}

interface CompletedGoalsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  completedGoals: CompletedGoal[];
}

export function CompletedGoalsDialog({ open, onOpenChange, completedGoals }: CompletedGoalsDialogProps) {
  // Sort by most recently completed
  const sortedGoals = [...completedGoals].sort((a, b) => 
    new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#161822]/90 backdrop-blur-xl border-[#222635] text-white max-h-[90vh] overflow-y-auto max-w-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#60a5fa]" />
            Past Completed Goals
          </DialogTitle>
          <DialogDescription>
            A history of all the financial milestones you have successfully accomplished.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {sortedGoals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <Trophy className="w-12 h-12 mb-4 opacity-20" />
              <p>No completed goals yet.</p>
              <p className="text-sm mt-1">Keep saving to see your history here!</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {sortedGoals.map((cg) => (
                <div key={cg.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-[#10121C] border border-[#222635] p-4 rounded-xl gap-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                      cg.type === 'Personal' 
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                        : 'bg-pink-500/10 border-pink-500/30 text-[#60a5fa]'
                    }`}>
                      {cg.type === 'Personal' ? <User className="w-5 h-5" /> : <Users className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="text-white font-semibold flex items-center gap-2">
                        {cg.name}
                      </h4>
                      <div className="flex items-center gap-3 text-sm text-slate-400 mt-1">
                        <span className={cg.type === 'Personal' ? 'text-emerald-500/70' : 'text-[#60a5fa]/70'}>
                          {cg.type}
                        </span>
                        <span>•</span>
                        <span>{new Date(cg.completedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-sm text-slate-400 mb-1">Target Saved</div>
                    <div className="text-xl font-bold text-white">
                      ₹{cg.targetAmount.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full bg-[#10121C] border-[#222635] text-gray-400 hover:bg-[#1A1D2D] hover:text-white">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
