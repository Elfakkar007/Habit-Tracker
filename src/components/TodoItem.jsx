// src/components/TodoItem.jsx
import { MdDelete, MdPublic, MdToday } from "react-icons/md";

// Konfigurasi tampilan per priority
const PRIORITY_CONFIG = {
  high:   { label: "High",   dot: "bg-rose-500",   text: "text-rose-500"   },
  medium: { label: "Med",    dot: "bg-amber-400",   text: "text-amber-500"  },
  low:    { label: "Low",    dot: "bg-emerald-400", text: "text-emerald-500" },
};

export default function TodoItem({ todo, isGlobal, onToggle, onDelete, isReadOnly }) {
  const priority = PRIORITY_CONFIG[todo.priority] || PRIORITY_CONFIG.medium;

  return (
    <div
      className={`
        flex items-center gap-2.5 px-3 py-2.5 rounded-xl group transition-all
        ${todo.done
          ? "opacity-50"
          : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
        }
      `}
    >
      {/* Priority dot */}
      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${priority.dot}`} />

      {/* Checkbox */}
      <button
        onClick={!isReadOnly ? onToggle : undefined}
        disabled={isReadOnly}
        className={`
          w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all
          ${todo.done
            ? "bg-emerald-500 border-emerald-500"
            : "border-slate-300 dark:border-slate-600 hover:border-emerald-400"
          }
          ${isReadOnly ? "cursor-default" : "cursor-pointer"}
        `}
      >
        {todo.done && (
          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      {/* Text */}
      <span
        className={`
          flex-1 text-sm font-medium transition-all min-w-0 truncate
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
          flex items-center gap-0.5 text-[10px] font-bold flex-shrink-0
          ${isGlobal
            ? "text-violet-400 dark:text-violet-400"
            : "text-sky-400 dark:text-sky-400"
          }
        `}
        title={isGlobal ? "Tugas global" : "Tugas harian"}
      >
        {isGlobal ? <MdPublic size={12} /> : <MdToday size={12} />}
      </span>

      {/* Delete button — hanya muncul saat hover dan tidak read-only */}
      {!isReadOnly && (
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-400 hover:text-rose-500 transition-all flex-shrink-0"
          title="Hapus"
        >
          <MdDelete size={14} />
        </button>
      )}
    </div>
  );
}