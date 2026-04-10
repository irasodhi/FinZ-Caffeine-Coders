import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";

interface InputDialogProps {
  open: boolean;
  title: string;
  description?: string;
  placeholder?: string;
  defaultValue?: string;
  inputType?: "text" | "number";
  confirmLabel?: string;
  accentColor?: "emerald" | "blue" | "red" | "amber";
  onConfirm: (value: string) => void;
  onCancel: () => void;
}

const accents: Record<string, { btn: string; border: string; focus: string }> = {
  emerald: {
    btn: "bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_0_12px_rgba(16,185,129,0.3)]",
    border: "border-emerald-500/30 focus:border-emerald-500/60",
    focus: "focus:ring-emerald-500/20",
  },
  blue: {
    btn: "bg-[#60a5fa] hover:bg-blue-500 text-white shadow-[0_0_12px_rgba(96,165,250,0.3)]",
    border: "border-[#60a5fa]/30 focus:border-[#60a5fa]/60",
    focus: "focus:ring-blue-400/20",
  },
  red: {
    btn: "bg-red-500 hover:bg-red-600 text-white shadow-[0_0_12px_rgba(239,68,68,0.3)]",
    border: "border-red-500/30 focus:border-red-500/60",
    focus: "focus:ring-red-500/20",
  },
  amber: {
    btn: "bg-amber-500 hover:bg-amber-600 text-white shadow-[0_0_12px_rgba(245,158,11,0.3)]",
    border: "border-amber-500/30 focus:border-amber-500/60",
    focus: "focus:ring-amber-500/20",
  },
};

export function InputDialog({
  open,
  title,
  description,
  placeholder = "Enter value...",
  defaultValue = "",
  inputType = "text",
  confirmLabel = "Confirm",
  accentColor = "emerald",
  onConfirm,
  onCancel,
}: InputDialogProps) {
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const accent = accents[accentColor];

  useEffect(() => {
    if (open) {
      setValue(defaultValue);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open, defaultValue]);

  const handleConfirm = () => {
    if (value.trim()) onConfirm(value.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleConfirm();
    if (e.key === "Escape") onCancel();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className="bg-[#161822]/90 backdrop-blur-xl border-[#222635] text-white max-w-sm p-0 overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <div className="px-6 pt-6 pb-4">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-white text-lg font-semibold">{title}</DialogTitle>
            {description && (
              <DialogDescription className="text-white/60 text-sm mt-1">
                {description}
              </DialogDescription>
            )}
          </DialogHeader>

          <input
            ref={inputRef}
            type={inputType}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            min={inputType === "number" ? "0" : undefined}
            className={`w-full bg-[#10121C]/80 border rounded-lg px-4 py-3 text-white placeholder-slate-500 text-sm outline-none transition-all focus:ring-2 ${accent.border} ${accent.focus} backdrop-blur-sm`}
          />
        </div>

        <DialogFooter className="px-6 pb-6 flex gap-2">
          <Button
            variant="outline"
            onClick={onCancel}
            className="flex-1 bg-[#10121C] border-[#222635] text-gray-400 hover:bg-[#1A1D2D] hover:text-white"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!value.trim()}
            className={`flex-1 font-semibold transition-all ${accent.btn}`}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
