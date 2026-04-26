// src/utils/dateUtils.js
import {
  getDaysInMonth,
  getDay,
  isToday,
  isSaturday,
  isSunday,
  format,
  setDate,
  differenceInCalendarDays,
  subDays,
} from "date-fns";

/**
 * Returns array of day objects for the given month/year.
 * Each object: { day: number, date: Date, dayAbbr: string, isToday: bool, isWeekend: bool }
 */
export function getDaysArray(year, month) {
  const daysInMonth = getDaysInMonth(new Date(year, month, 1));
  return Array.from({ length: daysInMonth }, (_, i) => {
    const date = new Date(year, month, i + 1);
    return {
      day: i + 1,
      date,
      dayAbbr: format(date, "EEE").slice(0, 2), // "Mo", "Tu", etc.
      isToday: isToday(date),
      isWeekend: isSaturday(date) || isSunday(date),
    };
  });
}

/**
 * Calculate % completion for a single habit across completed days.
 * Only counts days up to today if viewing current month.
 */
export function calcHabitPercent(completions, daysArray, isCurrentMonth) {
  const today = new Date();
  const relevantDays = isCurrentMonth
    ? daysArray.filter((d) => d.date <= today)
    : daysArray;
  if (relevantDays.length === 0) return 0;
  const done = relevantDays.filter((d) => completions[String(d.day)]).length;
  return Math.round((done / relevantDays.length) * 100);
}

/**
 * Calculate % completion for a single day across all habits.
 */
export function calcDayPercent(habits, day) {
  if (habits.length === 0) return 0;
  const done = habits.filter((h) => h.completions[String(day)]).length;
  return Math.round((done / habits.length) * 100);
}

/**
 * Calculate the current streak for a habit (consecutive days ending today or yesterday).
 */
export function calcStreak(completions) {
  let streak = 0;
  let checkDate = new Date();
  // If today is not done, start checking from yesterday
  if (!completions[String(checkDate.getDate())]) {
    checkDate = subDays(checkDate, 1);
  }
  while (true) {
    const key = String(checkDate.getDate());
    // Make sure we only check within the same month
    const monthKey = format(checkDate, "yyyy-MM");
    if (completions[key]) {
      streak++;
      checkDate = subDays(checkDate, 1);
      // Stop if we cross into a different month (completions only stores current month days)
      if (format(checkDate, "yyyy-MM") !== monthKey && streak > 0) break;
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Get color class based on percentage
 */
export function getPercentColor(pct) {
  if (pct >= 80) return "text-emerald-500";
  if (pct >= 50) return "text-amber-500";
  return "text-rose-500";
}

/**
 * Get bg color for cell based on percentage (for daily % row)
 */
export function getPercentBg(pct) {
  if (pct >= 80) return "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400";
  if (pct >= 50) return "bg-amber-500/20 text-amber-600 dark:text-amber-400";
  if (pct > 0) return "bg-rose-500/20 text-rose-600 dark:text-rose-400";
  return "text-slate-400 dark:text-slate-600";
}