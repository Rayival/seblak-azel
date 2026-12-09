import { useMemo, useState } from "react";
import { X, ClipboardCheck, Banknote, QrCode, CheckCircle2, AlertTriangle } from "lucide-react";
import { saveShiftClosing } from "../services/posService";
import { useAuth } from "../context/AuthContext";

export function ShiftClosingModal({ isOpen, orders, onClose }) {
  const { staffName } = useAuth();
  const [openingCash, setOpeningCash] = useState("100000");
  const [actualCash, setActualCash] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedReport, setSavedReport] = useState(null);

  const todayKey = new Date().toISOString().slice(0, 10);

  const summary = useMemo(() => {
    const validToday = orders.filter(
      (o) => o.dateKey === todayKey && o.status !== "void"
    );
    const totalCash = validToday
      .filter((o) => o.paymentMethod === "Tunai")
      .reduce((acc, o) => acc + (o.total || 0), 0);
    const totalQris = validToday
      .filter((o) => o.paymentMethod === "QRIS")
      .reduce((acc, o) => acc + (o.total || 0), 0);

    return {
      count: validToday.length,
      totalCash,
      totalQris,
      totalAll: totalCash + totalQris,
    };
  }, [orders, todayKey]);

  if (!isOpen) return null;

  const expectedCash = (Number(openingCash) || 0) + summary.totalCash;
  const actualNum = Number(actualCash) || 0;
  const discrepancy = actualCash === "" ? 0 : actualNum - expectedCash;

  const handleCloseShift = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const report = await saveShiftClosing({
        dateKey: todayKey,
        cashierName: staffName,
        openingCash,
        totalCashSales: summary.totalCash,
        totalQrisSales: summary.totalQris,
        totalOrdersCount: summary.count,
        actualCashDrawer: actualCash,
        notes,
      });
      setSavedReport(report);
    } finally {
      setSaving(false);
    }
  };

  const handleResetAndClose = () => {
    setSavedReport(null);
    setActualCash("");
    setNotes("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-obsidian-950/75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 bg-obsidian-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-extrabold text-sm">Tutup Shift & Rekap Laci Kas</h3>
              <span className="text-[11px] font-mono text-slate-400">
                Tanggal: {todayKey} — Kasir: {staffName}
              </span>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-obsidian-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {savedReport ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-base">
                Laporan Tutup Shift Tersimpan
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Data rekap kasir telah tercatat di Firestore dan dapat dipantau oleh Owner.
              </p>
            </div>
            <div className="bg-alabaster rounded-xl p-4 text-xs font-mono space-y-1.5 text-left tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500">Total Omzet ({savedReport.totalOrdersCount} trx):</span>
                <span className="font-bold">Rp {savedReport.totalRevenue.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ekspektasi Laci Tunai:</span>
                <span>Rp {savedReport.expectedCash.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Uang Fisik Laci:</span>
                <span>Rp {savedReport.actualCashDrawer.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold">
                <span>Selisih Kas:</span>
                <span
                  className={
                    savedReport.discrepancy === 0
                      ? "text-emerald-600"
                      : savedReport.discrepancy > 0
                      ? "text-blue-600"
                      : "text-chilli-600"
                  }
                >
                  {savedReport.discrepancy > 0 ? "+" : ""}
                  Rp {savedReport.discrepancy.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
            <button
              onClick={handleResetAndClose}
              className="w-full py-2.5 bg-obsidian-900 text-white font-bold text-xs rounded-xl"
            >
              Selesai
            </button>
          </div>
        ) : (
          <form onSubmit={handleCloseShift} className="p-5 space-y-4">
            {/* Ringkasan Sistem Hari Ini */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-alabaster border border-slate-200">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase">
                  <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Penjualan Tunai</span>
                </div>
                <div className="font-mono font-extrabold text-base text-slate-900 mt-1 tabular-nums">
                  Rp {summary.totalCash.toLocaleString("id-ID")}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-alabaster border border-slate-200">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase">
                  <QrCode className="w-3.5 h-3.5 text-chilli-600" />
                  <span>Penjualan QRIS</span>
                </div>
                <div className="font-mono font-extrabold text-base text-slate-900 mt-1 tabular-nums">
                  Rp {summary.totalQris.toLocaleString("id-ID")}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Modal Awal Laci (Rp)
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={openingCash}
                  onChange={(e) => setOpeningCash(e.target.value)}
                  className="w-full px-3 py-2 bg-alabaster border border-slate-200 rounded-xl text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-chilli-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Uang Fisik di Laci (Rp)
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={actualCash}
                  onChange={(e) => setActualCash(e.target.value)}
                  placeholder="Hitung uang tunai..."
                  className="w-full px-3 py-2 bg-alabaster border border-slate-200 rounded-xl text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-chilli-600"
                />
              </div>
            </div>

            {/* Indikator Rekonsiliasi */}
            <div className="p-3.5 rounded-xl bg-obsidian-900 text-white font-mono text-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between text-slate-400">
                <span>Ekspektasi Tunai (Modal + Sales):</span>
                <span className="text-white font-bold">
                  Rp {expectedCash.toLocaleString("id-ID")}
                </span>
              </div>
              {actualCash !== "" && (
                <div className="flex justify-between items-center pt-1.5 border-t border-obsidian-800">
                  <span>Status Selisih:</span>
                  <span
                    className={`font-bold flex items-center gap-1 ${
                      discrepancy === 0
                        ? "text-emerald-400"
                        : discrepancy > 0
                        ? "text-sky-400"
                        : "text-chilli-400"
                    }`}
                  >
                    {discrepancy < 0 && <AlertTriangle className="w-3.5 h-3.5" />}
                    {discrepancy === 0
                      ? "PAS (Rp 0)"
                      : `${discrepancy > 0 ? "+" : ""}Rp ${discrepancy.toLocaleString("id-ID")}`}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Catatan Shift (Opsional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Beli es batu Rp 10.000 dari laci kas"
                className="w-full px-3 py-2 bg-alabaster border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-chilli-600"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 bg-chilli-600 hover:bg-chilli-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition"
            >
              {saving ? "Menyimpan Laporan Shift..." : "Simpan & Tutup Shift Hari Ini"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}