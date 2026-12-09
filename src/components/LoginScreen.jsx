import { useState } from "react";
import { Lock, Mail, ArrowRight, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { BrandLogo } from "./BrandLogo";

export function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
    } catch {
      setError("Kredensial tidak valid. Periksa kembali email dan kata sandi staf.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-alabaster flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/90 shadow-sm p-8">
        <div className="flex items-center gap-3.5 mb-8">
          <BrandLogo className="w-11 h-11 shrink-0" />
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Seblak Azel POS
            </h1>
            <p className="text-xs font-medium text-slate-500">
              Terminal Kasir & Pemantauan Operasional
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-chilli-50 border border-chilli-200 text-chilli-700 text-xs font-semibold flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Akun Staf
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kasir@seblakazel.id"
                className="w-full pl-10 pr-4 py-2.5 bg-alabaster border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-chilli-600 focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-alabaster border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-chilli-600 focus:bg-white transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-obsidian-900 hover:bg-chilli-600 disabled:opacity-60 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 mt-2"
          >
            <span>{submitting ? "Memverifikasi Akses..." : "Masuk ke Sistem"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
          <span>Akses Kasir: Transaksi & Antrean</span>
          <span>Akses Owner: Analitik & Stok</span>
        </div>
      </div>
    </div>
  );
}