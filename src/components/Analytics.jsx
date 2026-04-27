// src/components/Analytics.jsx
import { useMemo } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import { isSameMonth, isBefore, startOfDay } from "date-fns";
import { getDaysArray, calcHabitPercent, calcDayPercent } from "../utils/dateUtils";
import { useTheme } from "../context/ThemeContext";

// Custom tooltip for line chart
function DailyTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 shadow-xl text-xs">
        <p className="font-bold text-slate-600 dark:text-slate-300 mb-1">Day {label}</p>
        <p className="font-black text-emerald-500">{payload[0].value}%</p>
      </div>
    );
  }
  return null;
}

// Custom tooltip for bar chart
function HabitTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 shadow-xl text-xs max-w-[150px]">
        <p className="font-bold text-slate-600 dark:text-slate-300 mb-1 truncate">{label}</p>
        <p className="font-black" style={{ color: payload[0].fill }}>{payload[0].value}%</p>
      </div>
    );
  }
  return null;
}

export default function Analytics({ habits, currentDate }) {
  const { isDark } = useTheme();
  const today = new Date();
  const isCurrentMonth = isSameMonth(currentDate, today);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = useMemo(() => getDaysArray(year, month), [year, month]);

  // Line chart data: daily % for each past/present day
  const dailyData = useMemo(() => {
    return days
      .filter((d) => {
        if (!isCurrentMonth) return true;
        return !isBefore(today, startOfDay(d.date));
      })
      .map((d) => ({
        day: d.day,
        pct: calcDayPercent(habits, d.day),
      }));
  }, [days, habits, isCurrentMonth, today]);

  // Bar chart data: per-habit %
  const habitData = useMemo(() => {
    return habits.map((h, i) => ({
      name: h.name.length > 12 ? h.name.slice(0, 12) + "…" : h.name,
      fullName: h.name,
      pct: calcHabitPercent(h.completions, days, isCurrentMonth),
      color: h.color,
    }));
  }, [habits, days, isCurrentMonth]);

  const avgDaily =
    dailyData.length > 0
      ? Math.round(dailyData.reduce((a, b) => a + b.pct, 0) / dailyData.length)
      : 0;

  const axisStyle = {
    fill: isDark ? "#94a3b8" : "#64748b",
    fontSize: 10,
  };

  const gridColor = isDark ? "#1e293b" : "#f1f5f9";

  if (habits.length === 0) {
  return (
    <div className="flex flex-col items-center justify-center py-24 space-y-3">
      <div className="text-5xl">📊</div>
      <p className="font-bold text-slate-600 dark:text-slate-300 text-base">
        Belum ada data performance
      </p>
      <p className="text-sm text-slate-400 dark:text-slate-500 text-center max-w-xs">
        Tambahkan habit di halaman Habits dan mulai tracking untuk melihat statistik di sini.
      </p>
    </div>
  );
}

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="text-base font-black text-slate-800 dark:text-white tracking-tight">
          Analytics
        </h2>
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Daily Trend Line Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-4 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm">
                Daily Completion Trend
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                % of habits completed each day
              </p>
            </div>
            <div className="text-right">
              <div className="text-xl font-black text-emerald-500">{avgDaily}%</div>
              <div className="text-[10px] text-slate-400">avg</div>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={dailyData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis
                dataKey="day"
                tick={axisStyle}
                tickLine={false}
                axisLine={false}
                interval={dailyData.length > 15 ? 4 : 1}
              />
              <YAxis
                tick={axisStyle}
                tickLine={false}
                axisLine={false}
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip content={<DailyTooltip />} />
              {avgDaily > 0 && (
                <ReferenceLine
                  y={avgDaily}
                  stroke="#10b981"
                  strokeDasharray="4 2"
                  strokeOpacity={0.4}
                />
              )}
              <Line
                type="monotone"
                dataKey="pct"
                stroke="#22c55e"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#22c55e", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "#22c55e" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Habit Performance Bar Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-4 shadow-sm">
          <div className="mb-4">
            <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm">
              Habit Performance
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Monthly completion rate per habit
            </p>
          </div>

          <ResponsiveContainer width="100%" height={180}>
            <BarChart
              data={habitData}
              margin={{ top: 4, right: 8, bottom: 20, left: -20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ ...axisStyle, fontSize: 9 }}
                tickLine={false}
                axisLine={false}
                angle={-25}
                textAnchor="end"
                interval={0}
              />
              <YAxis
                tick={axisStyle}
                tickLine={false}
                axisLine={false}
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip content={<HabitTooltip />} />
              <Bar dataKey="pct" radius={[4, 4, 0, 0]} maxBarSize={40}>
                {habitData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} fillOpacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "Best Day",
            value: dailyData.length
              ? `Day ${dailyData.reduce((a, b) => (b.pct > a.pct ? b : a), dailyData[0]).day}`
              : "—",
            sub: dailyData.length
              ? `${dailyData.reduce((a, b) => (b.pct > a.pct ? b : a), dailyData[0]).pct}%`
              : "",
            color: "text-emerald-500",
          },
          {
            label: "Best Habit",
            value: habitData.length
              ? habitData.reduce((a, b) => (b.pct > a.pct ? b : a), habitData[0]).fullName
              : "—",
            sub: habitData.length
              ? `${habitData.reduce((a, b) => (b.pct > a.pct ? b : a), habitData[0]).pct}%`
              : "",
            color: "text-blue-500",
          },
          {
            label: "Total Habits",
            value: habits.length,
            sub: "tracked",
            color: "text-violet-500",
          },
          {
            label: "Avg Completion",
            value: `${avgDaily}%`,
            sub: "per day",
            color: "text-amber-500",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-4 shadow-sm"
          >
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              {s.label}
            </p>
            <p className={`text-base font-black mt-1 truncate ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">{s.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}