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

// Inner app — only rendered when user is authenticated
function HabitApp() {
  const { user, loading: authLoading } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());

  const {
    habits,
    loading: habitsLoading,
    addHabit,
    deleteHabit,
    toggleDay,
    renameHabit,
  } = useHabits(user?.uid, currentDate);

  const goToPrevMonth = () => setCurrentDate((d) => subMonths(d, 1));
  const goToNextMonth = () => setCurrentDate((d) => addMonths(d, 1));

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
      {/* Sticky header with month navigation */}
      <MonthNavigation
        currentDate={currentDate}
        onPrev={goToPrevMonth}
        onNext={goToNextMonth}
      />

      {/* Main content */}
      <main className="max-w-[1600px] mx-auto px-3 sm:px-6 py-6 space-y-8">
        {/* Habit Grid */}
        <HabitGrid
          habits={habits}
          loading={habitsLoading}
          currentDate={currentDate}
          onToggle={toggleDay}
          onAdd={addHabit}
          onDelete={deleteHabit}
          onRename={renameHabit}
        />

        {/* Analytics Section */}
        <Analytics habits={habits} currentDate={currentDate} />
      </main>
    </div>
  );
}

// Root app with providers
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HabitApp />
      </AuthProvider>
    </ThemeProvider>
  );
}