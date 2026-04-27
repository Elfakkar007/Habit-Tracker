// src/components/HabitGrid.jsx
import { useState, useMemo, useRef, useEffect } from "react";
import { format, isSameMonth, setDate } from "date-fns";
import { MdCheck, MdAdd, MdDelete, MdEdit, MdLocalFireDepartment } from "react-icons/md";
import {
  getDaysArray,
  calcHabitPercent,
  calcDayPercent,
  calcStreak,
  getPercentColor,
  getPercentBg,
} from "../utils/dateUtils";
import AddHabitModal from "./AddHabitModal";

function HabitCell({ done, onToggle, color, isFuture }) {
  return (
    <button
      onClick={!isFuture ? onToggle : undefined}
      disabled={isFuture}
      className={`
        w-full h-full min-w-[44px] min-h-[44px] sm:min-w-[48px] sm:min-h-[48px] flex items-center justify-center rounded-xl mx-auto
        transition-all duration-150 select-none
        ${isFuture ? "opacity-30 cursor-not-allowed" : "cursor-pointer hover:opacity-80 active:scale-90"}
        ${done ? "shadow-sm" : "bg-slate-100 dark:bg-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-600"}
      `}
      style={done ? { backgroundColor: color + "33", borderWidth: 2, borderColor: color } : {}}
    >
      {done && <MdCheck size={22} style={{ color }} className="font-bold drop-shadow-sm" />}
    </button>
  );
}

export default function HabitGrid({
  habits, loading, currentDate, onToggle, onAdd, onDelete, onRename,
  onSelectDate, selectedDate,
}) {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [expandedId, setExpandedId] = useState(null); // State baru untuk tracking habit yang di-klik
  const todayRef = useRef(null);

  const today = new Date();
  const isCurrentMonth = isSameMonth(currentDate, today);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = useMemo(() => getDaysArray(year, month), [year, month]);

  useEffect(() => {
    if (!loading && todayRef.current) {
      setTimeout(() => {
        todayRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }, 100);
    }
  }, [loading]);

  const habitPercents = useMemo(
    () => habits.map((h) => calcHabitPercent(h.completions, days, isCurrentMonth)),
    [habits, days, isCurrentMonth]
  );
  const dayPercents = useMemo(() => days.map((d) => calcDayPercent(habits, d.day)), [habits, days]);
  const streaks = useMemo(() => habits.map((h) => calcStreak(h.completions)), [habits]);

  const startRename = (habit) => { setEditingId(habit.id); setEditingName(habit.name); };
  const submitRename = (habitId) => {
    if (editingName.trim()) onRename(habitId, editingName.trim());
    setEditingId(null);
  };

  const isSelectedDay = (dayObj) => {
    if (!selectedDate) return false;
    return selectedDate.getDate() === dayObj.day &&
      selectedDate.getMonth() === month &&
      selectedDate.getFullYear() === year;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-1 p-2 border-b border-slate-100 dark:border-slate-800">
              <div className="h-8 w-36 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <p className="text-base font-medium text-slate-500 dark:text-slate-400">
          {habits.length} habit{habits.length !== 1 ? "s" : ""} tracked
        </p>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-base font-bold rounded-xl transition-all active:scale-95 shadow-md shadow-emerald-500/20"
        >
          <MdAdd size={20} /> Add Habit
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <table className="w-full border-collapse min-w-[600px]">
          <thead>
            <tr>
              <th className="sticky left-0 z-20 bg-slate-50 dark:bg-slate-800 border-b border-r border-slate-200 dark:border-slate-700 px-4 py-3 text-left w-44 sm:w-56">
                <span className="font-bold text-slate-500 dark:text-slate-400 text-xs sm:text-sm uppercase tracking-wider">Habit</span>
              </th>
              {days.map((d) => {
                const isSelected = isSelectedDay(d);
                return (
                  <th
                    key={d.day}
                    ref={d.isToday ? todayRef : null}
                    onClick={() => onSelectDate?.(new Date(year, month, d.day))}
                    className={`
                      border-b border-slate-200 dark:border-slate-700 px-1.5 py-2 text-center
                      min-w-[48px] font-medium cursor-pointer select-none transition-colors
                      ${isSelected
                        ? "bg-emerald-100 dark:bg-emerald-900/40 ring-2 ring-inset ring-emerald-400"
                        : d.isToday
                        ? "bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                        : "bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
                      }
                    `}
                  >
                    <div className={`text-[11px] sm:text-xs font-bold uppercase ${d.isWeekend ? "text-orange-500" : "text-slate-400 dark:text-slate-500"}`}>
                      {d.dayAbbr}
                    </div>
                    <div className={`font-black text-sm sm:text-base ${
                      isSelected ? "text-emerald-600 dark:text-emerald-400"
                      : d.isToday ? "text-amber-600 dark:text-amber-400"
                      : d.isWeekend ? "text-orange-400"
                      : "text-slate-600 dark:text-slate-300"
                    }`}>
                      {d.day}
                    </div>
                  </th>
                );
              })}
              <th className="sticky right-0 z-20 bg-slate-50 dark:bg-slate-800 border-b border-l border-slate-200 dark:border-slate-700 px-3 py-3 text-center min-w-[64px]">
                <span className="font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider block">% Habit</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {habits.length === 0 ? (
              <tr>
                <td colSpan={days.length + 2} className="text-center py-12 text-slate-400 dark:text-slate-500">
                  <div className="text-4xl mb-2">🌱</div>
                  <p className="text-base font-medium">No habits yet.</p>
                  <p className="text-sm mt-1">Click "Add Habit" to get started!</p>
                </td>
              </tr>
            ) : (
              habits.map((habit, idx) => {
                const isFutureMonth = !isCurrentMonth && currentDate > today;
                const isExpanded = expandedId === habit.id;

                return (
                  <tr key={habit.id} className="group border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                    
                    {/* Kolom Nama Habit - Bisa Di-expand */}
                    <td 
                      className={`sticky left-0 z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50/80 dark:group-hover:bg-slate-800/80 border-r border-slate-200 dark:border-slate-700 px-3 py-2 transition-all cursor-pointer select-none`}
                      onClick={() => setExpandedId(isExpanded ? null : habit.id)}
                    >
                      <div className={`flex ${isExpanded ? "flex-col gap-3" : "items-center gap-2"}`}>
                        <div className="flex items-center gap-2.5 w-full">
                          <div className="w-3.5 h-3.5 rounded-full flex-shrink-0 shadow-sm" style={{ backgroundColor: habit.color }} />
                          
                          {editingId === habit.id ? (
                            <input
                              autoFocus value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onBlur={() => submitRename(habit.id)}
                              onKeyDown={(e) => { if (e.key === "Enter") submitRename(habit.id); if (e.key === "Escape") setEditingId(null); }}
                              className="flex-1 text-sm bg-transparent border-b-2 border-emerald-400 outline-none text-slate-800 dark:text-white min-w-0 py-1"
                              onClick={(e) => e.stopPropagation()} // Stop expand collapse kalau lagi ngetik
                              maxLength={40}
                            />
                          ) : (
                            <span className={`text-sm font-bold text-slate-700 dark:text-slate-200 transition-all
                              ${isExpanded ? "whitespace-normal break-words w-full leading-snug" : "truncate flex-1 max-w-[110px] sm:max-w-[160px]"}
                            `}>
                              {habit.name}
                            </span>
                          )}

                          {/* Streak mini (sembunyi kalau expanded biar rapi) */}
                          {!isExpanded && streaks[idx] > 0 && (
                            <span className="flex items-center gap-0.5 text-[11px] font-bold text-orange-500 ml-auto flex-shrink-0 bg-orange-50 dark:bg-orange-900/20 px-1.5 py-0.5 rounded-md">
                              <MdLocalFireDepartment size={14} />{streaks[idx]}
                            </span>
                          )}
                        </div>

                        {/* Action Menu (Muncul hanya saat di-klik/expanded) */}
                        {isExpanded && (
                          <div className="flex items-center justify-between w-full pt-2 border-t border-slate-100 dark:border-slate-700/50" onClick={(e) => e.stopPropagation()}>
                            {streaks[idx] > 0 ? (
                              <span className="flex items-center gap-1 text-xs font-bold text-orange-500">
                                <MdLocalFireDepartment size={16} /> Streak: {streaks[idx]}
                              </span>
                            ) : <span />}

                            <div className="flex gap-2">
                              <button 
                                onClick={() => { startRename(habit); setExpandedId(null); }} 
                                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs flex items-center gap-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-transform"
                              >
                                <MdEdit size={14} /> Edit
                              </button>
                              <button 
                                onClick={() => onDelete(habit.id)} 
                                className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 font-bold text-xs flex items-center gap-1.5 hover:bg-rose-100 dark:hover:bg-rose-900/50 active:scale-95 transition-transform"
                              >
                                <MdDelete size={14} /> Hapus
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Checkbox Sel */}
                    {days.map((d) => {
                      const isFuture = isCurrentMonth ? d.date > today : isFutureMonth;
                      const done = !!habit.completions[String(d.day)];
                      const isSelected = isSelectedDay(d);
                      return (
                        <td key={d.day} className={`p-1 sm:p-1.5 text-center ${isSelected ? "bg-emerald-50/60 dark:bg-emerald-900/10" : d.isToday ? "bg-amber-50/60 dark:bg-amber-900/10" : ""}`}>
                          <HabitCell done={done} onToggle={() => onToggle(habit.id, d.day)} color={habit.color} isFuture={isFuture} />
                        </td>
                      );
                    })}

                    {/* Persentase Individual */}
                    <td className="sticky right-0 z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50/80 dark:group-hover:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 px-2 py-2 text-center transition-colors">
                      <span className={`text-sm font-black ${getPercentColor(habitPercents[idx])}`}>{habitPercents[idx]}%</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          {/* Bagian Bawah (Persentase Harian) */}
          {habits.length > 0 && (
            <tfoot>
              <tr className="border-t-2 border-slate-200 dark:border-slate-700">
                <td className="sticky left-0 z-20 bg-slate-50 dark:bg-slate-800/90 border-r border-slate-200 dark:border-slate-700 px-4 py-3">
                  <span className="font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">% Harian</span>
                </td>
                {days.map((d) => {
                  const pct = dayPercents[d.day - 1];
                  const isSelected = isSelectedDay(d);
                  return (
                    <td key={d.day} className={`px-1 py-2 text-center ${isSelected ? "bg-emerald-50/60 dark:bg-emerald-900/10" : d.isToday ? "bg-amber-50/60 dark:bg-amber-900/10" : ""}`}>
                      {pct > 0
                        ? <span className={`text-xs font-black px-1.5 py-1 rounded-md ${getPercentBg(pct)}`}>{pct}%</span>
                        : <span className="text-xs font-bold text-slate-300 dark:text-slate-600">—</span>
                      }
                    </td>
                  );
                })}
                <td className="sticky right-0 z-20 bg-slate-50 dark:bg-slate-800/90 border-l border-slate-200 dark:border-slate-700 px-2 py-3 text-center">
                  <span className={`text-sm font-black ${getPercentColor(Math.round(habitPercents.reduce((a, b) => a + b, 0) / (habitPercents.length || 1)))}`}>
                    {Math.round(habitPercents.reduce((a, b) => a + b, 0) / (habitPercents.length || 1))}%
                  </span>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {showModal && <AddHabitModal onAdd={onAdd} onClose={() => setShowModal(false)} />}
    </div>
  );
}