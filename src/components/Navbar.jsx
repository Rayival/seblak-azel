import {
  Calculator,
  Flame,
  BarChart3,
  LogOut,
  ShieldCheck,
  UserCheck,
  ClipboardCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { BrandLogo } from "./BrandLogo";

export function Navbar({
  activeTab,
  setActiveTab,
  activeQueueCount,
  onOpenShiftModal,
}) {
  const { role, staffName, logout } = useAuth();

  return (
    <header className="bg-obsidian-900 text-white sticky top-0 z-40 border-b border-obsidian-800">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandLogo className="w-9 h-9" />
          <div>
            <span className="font-extrabold text-base tracking-tight block leading-none">
              SEBLAK AZEL
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              POS TERMINAL v2.0
            </span>
          </div>
        </div>

        <nav className="flex items-center bg-obsidian-950 p-1 rounded-xl border border-obsidian-800">
          <button
            onClick={() => setActiveTab("pos")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition ${
              activeTab === "pos"
                ? "bg-chilli-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Terminal Kasir</span>
          </button>

          <button
            onClick={() => setActiveTab("queue")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition ${
              activeTab === "queue"
                ? "bg-chilli-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>Antrean Dapur</span>
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded bg-obsidian-800 text-amber-400 tabular-nums">
              {activeQueueCount}
            </span>
          </button>

          {role === "owner" && (
            <button
              onClick={() => setActiveTab("owner")}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition ${
                activeTab === "owner"
                  ? "bg-chilli-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Dashboard Owner</span>
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenShiftModal}
            className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <ClipboardCheck className="w-4 h-4" />
            <span className="hidden md:inline">Tutup Shift</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-obsidian-800 border border-slate-700/60 text-xs">
            {role === "owner" ? (
              <ShieldCheck className="w-4 h-4 text-amber-400" />
            ) : (
              <UserCheck className="w-4 h-4 text-emerald-400" />
            )}
            <span className="font-semibold text-slate-200 capitalize">
              {staffName}
            </span>
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-obsidian-950 text-slate-400">
              {role}
            </span>
          </div>

          <button
            onClick={logout}
            title="Keluar Sesi"
            className="p-2 rounded-lg bg-obsidian-800 hover:bg-chilli-600 text-slate-300 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}