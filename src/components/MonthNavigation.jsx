// src/components/MonthNavigation.jsx
import { format } from "date-fns";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import { MdOutlineTrackChanges } from "react-icons/md";
import { BsMoonStarsFill, BsSunFill } from "react-icons/bs";
import { FiLogOut } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

export default function MonthNavigation({ currentDate, onPrev, onNext }) {
  const { isDark, setIsDark } = useTheme();
  const { user, logout } = useAuth();

  const isCurrentMonth =
    format(currentDate, "yyyy-MM") === format(new Date(), "yyyy-MM");

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/60 dark:border-slate-700/60 shadow-sm">
      <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-md">
            <MdOutlineTrackChanges size={18} className="text-white" />
          </div>
          <span className="font-black text-slate-800 dark:text-white text-lg hidden sm:block tracking-tight">
            HabitFlow
          </span>
        </div>

        {/* Month Selector — center */}
        <div className="flex items-center gap-2">
          <button
            onClick={onPrev}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            aria-label="Previous month"
          >
            <MdChevronLeft size={22} />
          </button>

          <div className="text-center min-w-[180px]">
            <h1 className="font-black text-slate-800 dark:text-white text-sm sm:text-base tracking-widest uppercase">
              Habit Tracker
            </h1>
            <div className="flex items-center justify-center gap-2">
              <p className="font-bold text-emerald-600 dark:text-emerald-400 text-base sm:text-lg">
                {format(currentDate, "MMMM yyyy")}
              </p>
              {isCurrentMonth && (
                <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded-full">
                  NOW
                </span>
              )}
            </div>
          </div>

          <button
            onClick={onNext}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            aria-label="Next month"
          >
            <MdChevronRight size={22} />
          </button>
        </div>

        {/* Right: theme + user */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <BsSunFill size={16} /> : <BsMoonStarsFill size={16} />}
          </button>

          {user && (
            <div className="flex items-center gap-2">
              {user.photoURL && (
                <img
                  src={user.photoURL}
                  alt={user.displayName}
                  className="w-7 h-7 rounded-full ring-2 ring-emerald-400 hidden sm:block"
                />
              )}
              <button
                onClick={logout}
                className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/30 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                title="Sign out"
              >
                <FiLogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}