// src/App.jsx
import { useState } from "react";
import { addMonths, subMonths } from "date-fns";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { useHabits } from "./hooks/useHabits";
import LoginPage from "./components/LoginPage";
import MonthNavigation from "./components/MonthNavigation";
import HabitGrid from "./components/HabitGrid";
import Analytics from "./components/Analytics";
import TodoSection from "./components/TodoSection";
import BottomNav from "./components/BottomNav";

function HabitApp() {
  const { user, loading: authLoading } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState("habits"); // "habits" | "performance"

  const {
    habits, loading: habitsLoading,
    addHabit, deleteHabit, toggleDay, renameHabit,
  } = useHabits(user?.uid, currentDate);

  const goToPrevMonth = () => {
    const prev = subMonths(currentDate, 1);
    setCurrentDate(prev);
    setSelectedDate(new Date(prev.getFullYear(), prev.getMonth(), 1));
  };

  const goToNextMonth = () => {
    const next = addMonths(currentDate, 1);
    setCurrentDate(next);
    setSelectedDate(new Date(next.getFullYear(), next.getMonth(), 1));
  };

  const handleSelectMonth = (date) => {
    setCurrentDate(date);
    setSelectedDate(new Date(date.getFullYear(), date.getMonth(), 1));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Sticky header */}
      <MonthNavigation
        currentDate={currentDate}
        onPrev={goToPrevMonth}
        onNext={goToNextMonth}
        onSelectMonth={handleSelectMonth}
      />

      {/* Main content — padding bottom agar tidak ketutup bottom nav */}
      <main className="max-w-[1600px] mx-auto px-3 sm:px-6 py-6 pb-28 space-y-8">

        {/* ── HALAMAN HABITS ─────────────────────────────────────── */}
        {activeTab === "habits" && (
          <>
            <HabitGrid
              habits={habits}
              loading={habitsLoading}
              currentDate={currentDate}
              selectedDate={selectedDate}
              onToggle={toggleDay}
              onAdd={addHabit}
              onDelete={deleteHabit}
              onRename={renameHabit}
              onSelectDate={setSelectedDate}
            />
            <TodoSection
              userId={user.uid}
              selectedDate={selectedDate}
            />
          </>
        )}

        {/* ── HALAMAN PERFORMANCE ────────────────────────────────── */}
        {activeTab === "performance" && (
          <Analytics habits={habits} currentDate={currentDate} />
        )}
      </main>

      {/* Floating bottom navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HabitApp />
      </AuthProvider>
    </ThemeProvider>
  );
}