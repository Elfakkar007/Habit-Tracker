// src/components/LoginPage.jsx
import { FcGoogle } from "react-icons/fc";
import { MdOutlineTrackChanges } from "react-icons/md";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { BsMoonStarsFill, BsSunFill } from "react-icons/bs";

export default function LoginPage() {
  const { signInWithGoogle } = useAuth();
  const { isDark, setIsDark } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background circles */}
      <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-80px] right-[-80px] w-[350px] h-[350px] rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

      {/* Theme toggle */}
      <button
        onClick={() => setIsDark(!isDark)}
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
      >
        {isDark ? <BsSunFill size={18} /> : <BsMoonStarsFill size={18} />}
      </button>

      <div className="w-full max-w-md">
        {/* Logo / branding */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 shadow-2xl shadow-emerald-500/30 mb-6">
            <MdOutlineTrackChanges size={40} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">
            HabitFlow
          </h1>
          <p className="text-slate-400 mt-2 text-base font-medium">
            Track your habits. Build your life.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          <h2 className="text-xl font-bold text-white mb-2">Welcome back</h2>
          <p className="text-slate-400 text-sm mb-8">
            Sign in to sync your habits across all devices and keep your streak alive.
          </p>

          <button
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-50 text-slate-800 font-semibold py-3.5 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
          >
            <FcGoogle size={22} />
            Continue with Google
          </button>

          <p className="text-center text-slate-500 text-xs mt-6">
            Your data is stored securely in Firebase.
            <br />
            Works offline with local sync.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-3 mt-6">
          {[
            { emoji: "🔥", label: "Streaks" },
            { emoji: "📊", label: "Analytics" },
            { emoji: "📴", label: "Offline" },
          ].map((f) => (
            <div
              key={f.label}
              className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center"
            >
              <div className="text-2xl mb-1">{f.emoji}</div>
              <div className="text-slate-400 text-xs font-medium">{f.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}