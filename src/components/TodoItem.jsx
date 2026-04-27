// src/components/TodoItem.jsx
import { MdDelete, MdPublic, MdToday } from "react-icons/md";

const PRIORITY_CONFIG = {
  high:   { label: "High",   dot: "bg-rose-500",   text: "text-rose-500"   },
  medium: { label: "Med",    dot: "bg-amber-400",  text: "text-amber-500"  },
  low:    { label: "Low",    dot: "bg-emerald-400",text: "text-emerald-500" },
};

export default function TodoItem({ todo, isGlobal, onToggle, onDelete, isReadOnly }) {
  const priority = PRIORITY_CONFIG[todo.priority] || PRIORITY_CONFIG.medium;

  return (
    <div
      className={`
        flex items-center gap-3.5 px-4 py-3.5 mb-2 rounded-2xl group transition-all
        ${todo.done
          ? "opacity-60 bg-slate-50/50 dark:bg-slate-800/30"
          : "bg-white dark:bg-slate-800/80 shadow-sm border border-slate-100 dark:border-slate-700/50"
        }
      `}
    >
      {/* Priority dot */}
      <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${priority.dot}`} />

      {/* Checkbox (Dibuat Lebih Besar) */}
      <button
        onClick={!isReadOnly ? onToggle : undefined}
        disabled={isReadOnly}
        className={`
          w-6 h-6 sm:w-7 sm:h-7 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all
          ${todo.done
            ? "bg-emerald-500 border-emerald-500"
            : "border-slate-300 dark:border-slate-500 hover:border-emerald-400"
          }
          ${isReadOnly ? "cursor-default" : "cursor-pointer active:scale-90"}
        `}
      >
        {todo.done && (
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      {/* Text */}
      <span
        className={`
          flex-1 text-sm sm:text-base font-medium transition-all min-w-0 truncate
          ${todo.done
            ? "line-through text-slate-400 dark:text-slate-500"
            : "text-slate-700 dark:text-slate-200"
          }
        `}
      >
        {todo.text}
      </span>

      {/* Badge: Global atau Daily */}
      <span
        className={`
          flex items-center justify-center w-6 h-6 rounded-full flex-shrink-0 bg-slate-100 dark:bg-slate-700
          ${isGlobal
            ? "text-violet-500 dark:text-violet-400"
            : "text-sky-500 dark:text-sky-400"
          }
        `}
        title={isGlobal ? "Tugas global" : "Tugas harian"}
      >
        {isGlobal ? <MdPublic size={14} /> : <MdToday size={14} />}
      </span>

      {/* Delete button (Dibuat lebih mudah di tap di mobile) */}
      {!isReadOnly && (
        <button
          onClick={onDelete}
          className="p-2 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-400 hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-100 transition-all flex-shrink-0 active:scale-90"
          title="Hapus"
        >
          <MdDelete size={18} />
        </button>
      )}
    </div>
  );
}