// src/components/TodoSection.jsx
import { useState } from "react";
import { format, isToday, isBefore, startOfDay } from "date-fns";
import { MdAdd, MdPublic, MdToday } from "react-icons/md";
import { useTodos } from "../hooks/useTodos";
import TodoItem from "./TodoItem";

const PRIORITY_OPTIONS = [
  { value: "high",   label: "🔴 High"   },
  { value: "medium", label: "🟡 Medium" },
  { value: "low",    label: "🟢 Low"    },
];

// Form tambah todo
function AddTodoForm({ onAdd, type }) {
  const [text, setText] = useState("");
  const [priority, setPriority] = useState("medium");
  const [open, setOpen] = useState(false);

  const isGlobal = type === "global";

  const handleSubmit = () => {
    if (!text.trim()) return;
    onAdd(text.trim(), priority);
    setText("");
    setPriority("medium");
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className={`
          flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl
          transition-all hover:scale-[1.02] active:scale-95
          ${isGlobal
            ? "text-violet-500 hover:bg-violet-50 dark:hover:bg-violet-900/20"
            : "text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-900/20"
          }
        `}
      >
        <MdAdd size={16} />
        {isGlobal ? "Tambah tugas global" : "Tambah tugas harian"}
        {isGlobal ? <MdPublic size={12} /> : <MdToday size={12} />}
      </button>
    );
  }

  return (
    <div className={`
      rounded-xl border p-3 space-y-2
      ${isGlobal
        ? "border-violet-200 dark:border-violet-800 bg-violet-50/50 dark:bg-violet-900/10"
        : "border-sky-200 dark:border-sky-800 bg-sky-50/50 dark:bg-sky-900/10"
      }
    `}>
      <input
        autoFocus
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSubmit();
          if (e.key === "Escape") setOpen(false);
        }}
        placeholder={isGlobal ? "Tugas global..." : "Tugas hari ini..."}
        className="w-full bg-transparent outline-none text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400"
        maxLength={100}
      />

      <div className="flex items-center gap-2">
        {/* Priority selector */}
        <div className="flex gap-1">
          {PRIORITY_OPTIONS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPriority(p.value)}
              className={`
                text-[11px] px-2 py-0.5 rounded-full border transition-all
                ${priority === p.value
                  ? "border-slate-400 dark:border-slate-400 bg-white dark:bg-slate-700 font-bold"
                  : "border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                }
              `}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        {/* Cancel */}
        <button
          onClick={() => setOpen(false)}
          className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 px-2 py-1"
        >
          Batal
        </button>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!text.trim()}
          className={`
            text-xs font-bold px-3 py-1.5 rounded-lg text-white transition-all
            disabled:opacity-40 disabled:cursor-not-allowed active:scale-95
            ${isGlobal ? "bg-violet-500 hover:bg-violet-600" : "bg-sky-500 hover:bg-sky-600"}
          `}
        >
          Tambah
        </button>
      </div>
    </div>
  );
}

export default function TodoSection({ userId, selectedDate }) {
  const {
    dailyTodos,
    globalTodos,
    loading,
    addDailyTodo,
    addGlobalTodo,
    toggleDailyTodo,
    toggleGlobalTodo,
    deleteDailyTodo,
    deleteGlobalTodo,
  } = useTodos(userId, selectedDate);

  const isSelectedToday = isToday(selectedDate);
  const isPastDate = isBefore(startOfDay(selectedDate), startOfDay(new Date()));
  // Hari kemarin dan sebelumnya = read only
  const isReadOnly = isPastDate && !isSelectedToday;

  // Sorting: undone dulu (high→medium→low), lalu done di bawah
  const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
  const sortTodos = (todos) => [
    ...todos.filter((t) => !t.done).sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]),
    ...todos.filter((t) => t.done),
  ];

  const sortedDaily = sortTodos(dailyTodos);
  const sortedGlobal = sortTodos(globalTodos);
  const allTodos = [
    ...sortedGlobal.map((t) => ({ ...t, isGlobal: true })),
    ...sortedDaily.map((t) => ({ ...t, isGlobal: false })),
  ];

  const totalDone = allTodos.filter((t) => t.done).length;
  const totalAll = allTodos.length;
  const completionPct = totalAll > 0 ? Math.round((totalDone / totalAll) * 100) : 0;

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <h2 className="text-base font-black text-slate-800 dark:text-white tracking-tight">
          To-Do
        </h2>
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl shadow-sm overflow-hidden">

        {/* Sub-header: tanggal + progress */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-sm font-black text-slate-800 dark:text-white">
              {isSelectedToday
                ? "Hari Ini"
                : format(selectedDate, "EEEE, d MMMM yyyy")}
            </p>
            {!isSelectedToday && (
              <p className="text-xs text-slate-400 dark:text-slate-500">
                {format(selectedDate, "EEEE, d MMMM yyyy")}
              </p>
            )}
            {isSelectedToday && (
              <p className="text-xs text-slate-400 dark:text-slate-500">
                {format(selectedDate, "EEEE, d MMMM yyyy")}
              </p>
            )}
          </div>

          {/* Progress badge */}
          {totalAll > 0 && (
            <div className="text-right">
              <p className={`text-lg font-black ${
                completionPct === 100
                  ? "text-emerald-500"
                  : completionPct >= 50
                  ? "text-amber-500"
                  : "text-slate-400"
              }`}>
                {completionPct}%
              </p>
              <p className="text-[10px] text-slate-400">{totalDone}/{totalAll} selesai</p>
            </div>
          )}
        </div>

        {/* Todo list */}
        <div className="px-1 py-2 min-h-[60px]">
          {loading ? (
            <div className="flex items-center justify-center py-6">
              <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : allTodos.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-2xl mb-1">✅</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                {isReadOnly ? "Tidak ada tugas di hari ini." : "Belum ada tugas. Tambahkan di bawah!"}
              </p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {allTodos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  isGlobal={todo.isGlobal}
                  isReadOnly={isReadOnly}
                  onToggle={() =>
                    todo.isGlobal
                      ? toggleGlobalTodo(todo.id, todo.done)
                      : toggleDailyTodo(todo.id, todo.done)
                  }
                  onDelete={() =>
                    todo.isGlobal
                      ? deleteGlobalTodo(todo.id)
                      : deleteDailyTodo(todo.id)
                  }
                />
              ))}
            </div>
          )}
        </div>

        {/* Add forms — hanya tampil kalau bukan hari lalu */}
        {!isReadOnly && (
          <div className="px-3 pb-3 pt-1 space-y-1 border-t border-slate-100 dark:border-slate-800">
            <AddTodoForm onAdd={addDailyTodo} type="daily" />
            <AddTodoForm onAdd={addGlobalTodo} type="global" />
          </div>
        )}

        {/* Read only notice */}
        {isReadOnly && (
          <div className="px-4 pb-3 pt-1">
            <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
              📅 Hari ini sudah lewat — hanya bisa dilihat
            </p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-1">
        <div className="flex items-center gap-1 text-[11px] text-slate-400">
          <MdToday size={12} className="text-sky-400" />
          Tugas harian
        </div>
        <div className="flex items-center gap-1 text-[11px] text-slate-400">
          <MdPublic size={12} className="text-violet-400" />
          Tugas global (muncul terus sampai selesai)
        </div>
      </div>
    </div>
  );
}