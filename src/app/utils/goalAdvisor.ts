export interface GoalInsight {
  emoji: string;
  message: string;
  type: "success" | "warning" | "tip" | "encourage" | "danger";
}

interface GoalData {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  monthlyContribution?: number;
}

function pickVariant(id: string, count: number): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) % 1000;
  return hash % count;
}

export function getGoalInsight(goal: GoalData): GoalInsight {
  const remaining = goal.targetAmount - goal.currentAmount;
  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const today = new Date();
  const monthly = goal.monthlyContribution ?? 0;
  const hasMonthly = monthly > 0;
  const hasDeadline = !!goal.deadline;

  if (progress >= 100) {
    return { emoji: "🏆", message: "You've fully funded this goal! Hit Complete Goal to log it as an achievement.", type: "success" };
  }

  if (hasDeadline) {
    const deadlineDate = new Date(goal.deadline!);
    const monthsLeft = (deadlineDate.getFullYear() - today.getFullYear()) * 12 + (deadlineDate.getMonth() - today.getMonth());

    if (monthsLeft <= 0) {
      return { emoji: "🚨", message: `Deadline missed! You still need ₹${remaining.toLocaleString()}. Update your deadline to get back on track.`, type: "danger" };
    }

    const requiredMonthly = remaining / monthsLeft;

    if (hasMonthly) {
      const currentMonths = Math.ceil(remaining / monthly);
      const projectedDate = new Date(today);
      projectedDate.setMonth(projectedDate.getMonth() + currentMonths);
      const projectedLabel = projectedDate.toLocaleDateString("en-IN", { month: "short", year: "numeric" });

      if (monthly < requiredMonthly * 0.5) {
        const shortfall = Math.ceil(requiredMonthly - monthly);
        return { emoji: "🐌", message: `You're saving too slowly! At ₹${monthly.toLocaleString()}/month you'll finish in ${currentMonths} months (${projectedLabel}), way past your deadline. You need ₹${shortfall.toLocaleString()}/month more to catch up.`, type: "danger" };
      }

      if (monthly < requiredMonthly) {
        const shortfall = Math.ceil(requiredMonthly - monthly);
        const monthsLate = currentMonths - monthsLeft;
        return { emoji: "📉", message: `You're ${monthsLate} month${monthsLate !== 1 ? "s" : ""} behind your deadline. Add just ₹${shortfall.toLocaleString()}/month (total ₹${Math.ceil(requiredMonthly).toLocaleString()}) to get back on track.`, type: "warning" };
      }

      const boostedMonthly = Math.ceil((monthly * 1.3) / 100) * 100;
      const boostedMonths = Math.ceil(remaining / boostedMonthly);
      const monthsSaved = currentMonths - boostedMonths;
      const variant = pickVariant(goal.id, 3);
      if (variant === 0) return { emoji: "🚀", message: `You're on track — great discipline! Boost to ₹${boostedMonthly.toLocaleString()}/month and finish ${monthsSaved} month${monthsSaved !== 1 ? "s" : ""} before your deadline.`, type: "success" };
      if (variant === 1) return { emoji: "💎", message: `Consistent saving is your superpower! You'll hit your goal by ${projectedLabel}. Want faster? Try ₹${boostedMonthly.toLocaleString()}/month.`, type: "success" };
      return { emoji: "✅", message: `Perfect pace! You're aligned with your deadline. A small ₹${boostedMonthly - monthly} top-up each month would get you there even sooner.`, type: "success" };
    }

    const needed = Math.ceil(requiredMonthly);
    const faster = Math.ceil((remaining / Math.max(1, monthsLeft - 2)) / 100) * 100;
    const variant = pickVariant(goal.id, 2);
    if (variant === 0) return { emoji: "⏰", message: `${monthsLeft} months left. You need ₹${needed.toLocaleString()}/month to hit your deadline. Save ₹${faster.toLocaleString()}/month instead and finish 2 months early!`, type: "tip" };
    return { emoji: "📅", message: `Deadline in ${monthsLeft} months. Set up ₹${needed.toLocaleString()}/month now — or go aggressive at ₹${faster.toLocaleString()}/month to finish ahead of schedule.`, type: "tip" };
  }

  if (hasMonthly) {
    const currentMonths = Math.ceil(remaining / monthly);
    const projectedDate = new Date(today);
    projectedDate.setMonth(projectedDate.getMonth() + currentMonths);
    const projectedLabel = projectedDate.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
    const boostedMonthly = Math.ceil((monthly * 1.5) / 100) * 100;
    const boostedMonths = Math.ceil(remaining / boostedMonthly);
    const doubleMonthly = monthly * 2;
    const doubleMonths = Math.ceil(remaining / doubleMonthly);
    const monthsSaved = currentMonths - boostedMonths;

    if (progress < 10 && currentMonths > 24) {
      return { emoji: "🐌", message: `You're saving too slowly — at this rate it'll take ${currentMonths} months! Bump up to ₹${boostedMonthly.toLocaleString()}/month to cut it down to just ${boostedMonths} months.`, type: "danger" };
    }
    if (progress >= 75) {
      const variant = pickVariant(goal.id, 2);
      return variant === 0
        ? { emoji: "🎯", message: `Almost done — just ${currentMonths} month${currentMonths !== 1 ? "s" : ""} to go! Bump to ₹${boostedMonthly.toLocaleString()}/month and finish ${monthsSaved} month${monthsSaved !== 1 ? "s" : ""} sooner.`, type: "encourage" }
        : { emoji: "🔥", message: `${progress.toFixed(0)}% there — you're in the final stretch! Finish by ${projectedLabel}, or faster if you top up to ₹${boostedMonthly.toLocaleString()}/month.`, type: "encourage" };
    }
    if (progress >= 50) {
      const variant = pickVariant(goal.id, 2);
      return variant === 0
        ? { emoji: "💪", message: `Over halfway there! You'll finish by ${projectedLabel}. Double to ₹${doubleMonthly.toLocaleString()}/month and close it in just ${doubleMonths} months.`, type: "encourage" }
        : { emoji: "📈", message: `Solid ${progress.toFixed(0)}% progress! Adding just ₹${boostedMonthly - monthly} more per month saves you ${monthsSaved} month${monthsSaved !== 1 ? "s" : ""} — done by ${projectedLabel}.`, type: "encourage" };
    }

    const variant = pickVariant(goal.id, 3);
    if (variant === 0) return { emoji: "💡", message: `At ₹${monthly.toLocaleString()}/month you'll finish in ${currentMonths} months. Saving ₹${boostedMonthly.toLocaleString()}/month instead cuts that to ${boostedMonths} months — ${monthsSaved} months earlier!`, type: "tip" };
    if (variant === 1) return { emoji: "📊", message: `Current pace: ${currentMonths} months to goal. A ₹${boostedMonthly - monthly} monthly increase brings it down to ${boostedMonths} months. Small change, big impact!`, type: "tip" };
    return { emoji: "🌱", message: `Building good habits! At ₹${monthly.toLocaleString()}/month you'll reach your goal by ${projectedLabel}. Try ₹${boostedMonthly.toLocaleString()}/month to get there faster.`, type: "tip" };
  }

  if (progress >= 50) {
    return { emoji: "🌟", message: `You're ${progress.toFixed(0)}% there — great work! Set a monthly saving target to see exactly when you'll finish this goal.`, type: "encourage" };
  }
  if (progress > 0) {
    const suggestedMonthly = Math.ceil(goal.targetAmount / 12 / 100) * 100;
    const variant = pickVariant(goal.id, 3);
    if (variant === 0) return { emoji: "✨", message: `Good start! Save ₹${suggestedMonthly.toLocaleString()}/month and you could finish this goal in about a year.`, type: "tip" };
    if (variant === 1) return { emoji: "⚡", message: `No saving schedule yet. Set ₹${suggestedMonthly.toLocaleString()}/month now and you're done in 12 months — that's just ₹${Math.ceil(suggestedMonthly / 30).toLocaleString()}/day!`, type: "tip" };
    return { emoji: "🗓️", message: `Add a deadline to unlock a personalised month-by-month savings plan for "${goal.name}". No deadline = no urgency!`, type: "tip" };
  }

  return { emoji: "🎯", message: `Set a monthly contribution or deadline to get a personalised savings plan for this goal.`, type: "tip" };
}
