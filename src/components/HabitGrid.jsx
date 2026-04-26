// src/components/HabitGrid.jsx
import { useState, useMemo } from "react";
import { format, isSameMonth } from "date-fns";
import { MdCheck, MdAdd, MdDelete, MdEdit, MdClose, MdLocalFireDepartment } from "react-icons/md";
import {
  getDaysArray,
  calcHabitPercent,
  calcDayPercent,
  calcStreak,
  getPercentColor,
  getPercentBg,
} from "../utils/dateUtils";
import AddHabitModal from "./AddHabitModal";

// Single habit completion cell
function HabitCell({ done, onToggle, color, isFuture }) {
  return (
    <button
      onClick={!isFuture ? onToggle : undefined}
      disabled={isFuture}
      className={`
        w-full h-full min-w-[32px] min-h-[34px] flex items-center justify-center rounded-md mx-auto
        transition-all duration-150 select-none
        ${isFuture
          ? "opacity-30 cursor-not-allowed"
          : "cursor-pointer hover:opacity-80 active:scale-90"
        }
        ${done
          ? "shadow-sm"
          : "bg-slate-100 dark:bg-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-600"
        }
      `}
      style={done ? { backgroundColor: color + "33", borderWidth: 1, borderColor: color } : {}}
      aria-label={done ? "Mark incomplete" : "Mark complete"}
    >
      {done && (
        <MdCheck
          size={14}
          style={{ color }}
          className="font-bold drop-shadow-sm"
        />
      )}
    </button>
  );
}

export default function HabitGrid({ habits, loading, currentDate, onToggle, onAdd, onDelete, onRename }) {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const today = new Date();
  const isCurrentMonth = isSameMonth(currentDate, today);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = useMemo(() => getDaysArray(year, month), [year, month]);

  // Per-habit percentages
  const habitPercents = useMemo(
    () =>
      habits.map((h) =>
        calcHabitPercent(h.completions, days, isCurrentMonth)
      ),
    [habits, days, isCurrentMonth]
  );

  // Per-day percentages
  const dayPercents = useMemo(
    () => days.map((d) => calcDayPercent(habits, d.day)),
    [habits, days]
  );

  // Streaks
  const streaks = useMemo(
    () => habits.map((h) => calcStreak(h.completions)),
    [habits]
  );

  const startRename = (habit) => {
    setEditingId(habit.id);
    setEditingName(habit.name);
  };

  const submitRename = (habitId) => {
    if (editingName.trim()) onRename(habitId, editingName.trim());
    setEditingId(null);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between px-1">
          <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          <div className="h-8 w-28 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse" />
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-1 p-2 border-b border-slate-100 dark:border-slate-800">
              <div className="h-8 w-36 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
              {[...Array(10)].map((_, j) => (
                <div key={j} className="h-8 w-8 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Add habit button row */}
      <div className="flex items-center justify-between px-1">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {habits.length} habit{habits.length !== 1 ? "s" : ""} tracked
        </p>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold rounded-xl transition-all active:scale-95 shadow-md shadow-emerald-500/20"
        >
          <MdAdd size={18} />
          Add Habit
        </button>
      </div>

      {/* Scrollable grid */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <table className="w-full border-collapse text-xs sm:text-sm min-w-[600px]">
          <thead>
            <tr>
              {/* Habit name column header */}
              <th className="sticky left-0 z-10 bg-slate-50 dark:bg-slate-800 border-b border-r border-slate-200 dark:border-slate-700 px-3 py-2.5 text-left w-36 sm:w-48">
                <span className="font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                  Habit
                </span>
              </th>

              {/* Day columns */}
              {days.map((d) => (
                <th
                  key={d.day}
                  className={`
                    border-b border-slate-200 dark:border-slate-700 px-1 py-1.5 text-center
                    min-w-[36px] font-medium
                    ${d.isToday
                      ? "bg-amber-50 dark:bg-amber-900/30"
                      : "bg-slate-50 dark:bg-slate-800"
                    }
                  `}
                >
                  <div
                    className={`text-[10px] font-bold uppercase ${
                      d.isWeekend
                        ? "text-orange-500"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {d.dayAbbr}
                  </div>
                  <div
                    className={`font-black text-xs ${
                      d.isToday
                        ? "text-amber-600 dark:text-amber-400"
                        : d.isWeekend
                        ? "text-orange-400"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {d.day}
                  </div>
                </th>
              ))}

              {/* % Habit column header */}
              <th className="sticky right-0 z-10 bg-slate-50 dark:bg-slate-800 border-b border-l border-slate-200 dark:border-slate-700 px-2 py-2.5 text-center min-w-[56px]">
                <span className="font-bold text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider block">
                  % Habit
                </span>
              </th>
            </tr>
          </thead>

          <tbody>
            {habits.length === 0 ? (
              <tr>
                <td
                  colSpan={days.length + 2}
                  className="text-center py-12 text-slate-400 dark:text-slate-500"
                >
                  <div className="text-3xl mb-2">🌱</div>
                  <p className="text-sm font-medium">No habits yet.</p>
                  <p className="text-xs mt-1">Click "Add Habit" to get started!</p>
                </td>
              </tr>
            ) : (
              habits.map((habit, idx) => {
                const isFutureMonth =
                  !isCurrentMonth &&
                  currentDate > today;

                return (
                  <tr
                    key={habit.id}
                    className="group border-b border-slate-100 dark:border-slate-700/50 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors"
                  >
                    {/* Habit name cell */}
                    <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50/80 dark:group-hover:bg-slate-800/80 border-r border-slate-200 dark:border-slate-700 px-2 py-1.5 transition-colors">
                      <div className="flex items-center gap-1.5">
                        {/* Color dot */}
                        <div
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: habit.color }}
                        />

                        {/* Editable name */}
                        {editingId === habit.id ? (
                          <input
                            autoFocus
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onBlur={() => submitRename(habit.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") submitRename(habit.id);
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            className="flex-1 text-xs bg-transparent border-b border-emerald-400 outline-none text-slate-800 dark:text-white min-w-0 py-0.5"
                            maxLength={40}
                          />
                        ) : (
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate flex-1 max-w-[90px] sm:max-w-[140px]">
                            {habit.name}
                          </span>
                        )}

                        {/* Streak badge */}
                        {streaks[idx] > 0 && (
                          <span className="flex items-center gap-0.5 text-[10px] font-bold text-orange-500 ml-auto flex-shrink-0">
                            <MdLocalFireDepartment size={11} />
                            {streaks[idx]}
                          </span>
                        )}

                        {/* Edit/Delete buttons (visible on hover) */}
                        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                          <button
                            onClick={() => startRename(habit)}
                            className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                            title="Rename"
                          >
                            <MdEdit size={12} />
                          </button>
                          <button
                            onClick={() => onDelete(habit.id)}
                            className="p-0.5 rounded hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-400 hover:text-rose-500 transition-colors"
                            title="Delete"
                          >
                            <MdDelete size={12} />
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Day completion cells */}
                    {days.map((d) => {
                      const isFuture = isCurrentMonth
                        ? d.date > today
                        : isFutureMonth;
                      const done = !!habit.completions[String(d.day)];
                      return (
                        <td
                          key={d.day}
                          className={`p-0.5 text-center ${
                            d.isToday
                              ? "bg-amber-50/60 dark:bg-amber-900/10"
                              : ""
                          }`}
                        >
                          <HabitCell
                            done={done}
                            onToggle={() => onToggle(habit.id, d.day)}
                            color={habit.color}
                            isFuture={isFuture}
                          />
                        </td>
                      );
                    })}

                    {/* % Habit cell */}
                    <td className="sticky right-0 z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50/80 dark:group-hover:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 px-1 py-1.5 text-center transition-colors">
                      <span
                        className={`text-xs font-black ${getPercentColor(habitPercents[idx])}`}
                      >
                        {habitPercents[idx]}%
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          {/* Footer: % Harian (daily totals) */}
          {habits.length > 0 && (
            <tfoot>
              <tr className="border-t-2 border-slate-200 dark:border-slate-700">
                <td className="sticky left-0 z-10 bg-slate-50 dark:bg-slate-800/90 border-r border-slate-200 dark:border-slate-700 px-3 py-2">
                  <span className="font-bold text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider">
                    % Harian
                  </span>
                </td>

                {days.map((d) => {
                  const pct = dayPercents[d.day - 1];
                  return (
                    <td
                      key={d.day}
                      className={`px-0.5 py-1.5 text-center ${
                        d.isToday ? "bg-amber-50/60 dark:bg-amber-900/10" : ""
                      }`}
                    >
                      {pct > 0 ? (
                        <span
                          className={`text-[10px] font-black px-1 py-0.5 rounded ${getPercentBg(pct)}`}
                        >
                          {pct}%
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-300 dark:text-slate-600">—</span>
                      )}
                    </td>
                  );
                })}

                <td className="sticky right-0 z-10 bg-slate-50 dark:bg-slate-800/90 border-l border-slate-200 dark:border-slate-700 px-1 py-2 text-center">
                  <span
                    className={`text-xs font-black ${getPercentColor(
                      Math.round(habitPercents.reduce((a, b) => a + b, 0) / (habitPercents.length || 1))
                    )}`}
                  >
                    {Math.round(
                      habitPercents.reduce((a, b) => a + b, 0) / (habitPercents.length || 1)
                    )}%
                  </span>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Add habit modal */}
      {showModal && (
        <AddHabitModal
          onAdd={onAdd}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}