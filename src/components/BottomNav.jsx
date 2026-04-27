// src/components/BottomNav.jsx
import { MdGridOn, MdBarChart } from "react-icons/md";

const TABS = [
  { id: "habits",      label: "Habits",      icon: MdGridOn   },
  { id: "performance", label: "Performance", icon: MdBarChart },
];

export default function BottomNav({ activeTab, onTabChange }) {
  return (
    // Floating bottom nav — fixed, horizontally centered
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50">
      <div className="flex items-center gap-1 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/60 dark:border-slate-700/60 rounded-2xl px-2 py-2 shadow-xl shadow-black/10 dark:shadow-black/40">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm
                transition-all duration-200 select-none
                ${isActive
                  ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/30 scale-105"
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200"
                }
              `}
            >
              <Icon size={18} />
            </button>
          );
        })}
      </div>
    </div>
  );
}