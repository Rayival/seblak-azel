import { useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import {
  Download,
  TrendingUp,
  ShoppingBag,
  Receipt,
  PackagePlus,
  Plus,
  Pencil,
  Trash2,
  Printer,
  Ban,
  AlertTriangle,
  ClipboardCheck,
} from "lucide-react";
import {
  refillProductStock,
  deleteProduct,
  voidOrderWithRestock,
} from "../services/posService";
import { seedInitialProducts } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { MenuFormModal } from "./MenuFormModal";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

export function OwnerDashboard({ orders, products, shifts, onReprintReceipt }) {
  const { staffName } = useAuth();
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const todayKey = new Date().toISOString().slice(0, 10);

  // Filter hanya transaksi valid (bukan void) untuk omzet & grafik
  const validOrders = useMemo(
    () => orders.filter((o) => o.status !== "void"),
    [orders]
  );

  const todayOrders = useMemo(
    () => validOrders.filter((o) => o.dateKey === todayKey),
    [validOrders, todayKey]
  );

  const todayRevenue = useMemo(
    () => todayOrders.reduce((sum, o) => sum + (o.total || 0), 0),
    [todayOrders]
  );

  const avgOrderValue = todayOrders.length > 0 ? todayRevenue / todayOrders.length : 0;

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 10),
    [products]
  );

  const revenueChartData = useMemo(() => {
    const days = [];
    const totals = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric" });
      const daySum = validOrders
        .filter((o) => o.dateKey === key)
        .reduce((acc, o) => acc + (o.total || 0), 0);

      days.push(label);
      totals.push(daySum);
    }

    return {
      labels: days,
      datasets: [
        {
          label: "Pendapatan (Rp)",
          data: totals,
          borderColor: "#DC2626",
          backgroundColor: "rgba(220, 38, 38, 0.08)",
          borderWidth: 2.5,
          pointBackgroundColor: "#DC2626",
          tension: 0.35,
          fill: true,
        },
      ],
    };
  }, [validOrders]);

  const topToppingsChartData = useMemo(() => {
    const countMap = {};
    validOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        if (item.category !== "drink") {
          countMap[item.name] = (countMap[item.name] || 0) + item.qty;
        }
      });
    });

    const sorted = Object.entries(countMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      labels: sorted.length ? sorted.map(([name]) => name) : ["Belum ada data"],
      datasets: [
        {
          label: "Porsi Terjual",
          data: sorted.length ? sorted.map(([, qty]) => qty) : [0],
          backgroundColor: ["#141619", "#DC2626", "#EA580C", "#D97706", "#059669"],
          borderRadius: 6,
        },
      ],
    };
  }, [validOrders]);

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Hapus permanen menu "${product.name}" dari katalog?`)) return;
    await deleteProduct(product.id);
  };

  const handleVoidOrder = async (order) => {
    const reason = window.prompt(
      `Batalkan transaksi #${order.queueNo} (${order.customerName}) dan kembalikan stok?\nMasukkan alasan pembatalan:`,
      "Salah input kasir"
    );
    if (reason === null) return;
    try {
      await voidOrderWithRestock(order.id, reason, staffName);
    } catch (err) {
      window.alert(err.message);
    }
  };

  const handleExportCsv = () => {
    const header = "No_Antrean,Tanggal,Pelanggan,Metode,Status,Total\n";
    const rows = orders
      .map(
        (o) =>
          `${o.queueNo},${o.dateKey},"${o.customerName}",${o.paymentMethod},${o.status},${o.total}`
      )
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Laporan_Seblak_Azel_${todayKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1600px] mx-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Executive Owner Overview
          </h1>
          <p className="text-xs text-slate-500">
            Analitik omzet, manajemen menu & harga, audit transaksi, serta rekap tutup shift
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {products.length === 0 && (
            <button
              onClick={seedInitialProducts}
              className="px-3.5 py-2.5 bg-obsidian-900 text-white text-xs font-bold rounded-xl"
            >
              Isi Data Menu Awal
            </button>
          )}
          <button
            onClick={() => {
              setEditingProduct(null);
              setMenuModalOpen(true);
            }}
            className="px-4 py-2.5 bg-chilli-600 hover:bg-chilli-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Menu Baru</span>
          </button>
          <button
            onClick={handleExportCsv}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* Peringatan Stok Menipis */}
      {lowStockProducts.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900">
            <span className="font-extrabold block mb-0.5">
              Peringatan Stok Menipis ({lowStockProducts.length} Item)
            </span>
            <span>
              Segera lakukan restock untuk:{" "}
              <strong>
                {lowStockProducts.map((p) => `${p.name} (${p.stock})`).join(", ")}
              </strong>
            </span>
          </div>
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Omzet Bersih Hari Ini
            </span>
            <div className="text-2xl font-mono font-extrabold text-slate-900 mt-1 tabular-nums">
              Rp {todayRevenue.toLocaleString("id-ID")}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-chilli-50 text-chilli-600">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Transaksi Valid Hari Ini
            </span>
            <div className="text-2xl font-mono font-extrabold text-slate-900 mt-1 tabular-nums">
              {todayOrders.length} Pesanan
            </div>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Receipt className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Rata-Rata Keranjang
            </span>
            <div className="text-2xl font-mono font-extrabold text-slate-900 mt-1 tabular-nums">
              Rp {Math.round(avgOrderValue).toLocaleString("id-ID")}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grafik Chart.js */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200">
          <h3 className="font-bold text-slate-900 text-sm mb-4">
            Tren Pendapatan 7 Hari Terakhir
          </h3>
          <div className="h-64">
            <Line
              data={revenueChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200">
          <h3 className="font-bold text-slate-900 text-sm mb-4">
            Top 5 Topping Terlaris (Porsi)
          </h3>
          <div className="h-64">
            <Bar
              data={topToppingsChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>
      </div>

      {/* CRUD Menu, Harga & Stok */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Manajemen Menu, Harga & Stok
            </h3>
            <p className="text-xs text-slate-500">
              Ubah harga jual, restock cepat, atau hapus item yang sudah tidak dijual
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-alabaster text-slate-500 font-bold uppercase border-b border-slate-200">
              <tr>
                <th className="p-3.5">Item</th>
                <th className="p-3.5">Kategori</th>
                <th className="p-3.5">Harga</th>
                <th className="p-3.5">Sisa Stok</th>
                <th className="p-3.5 text-right">Restock & Kelola</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-alabaster/50">
                  <td className="p-3.5 font-bold text-slate-900">{p.name}</td>
                  <td className="p-3.5 uppercase font-mono text-slate-500">{p.category}</td>
                  <td className="p-3.5 font-mono font-bold tabular-nums">
                    Rp {p.price.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3.5 font-mono font-bold tabular-nums">
                    <span
                      className={`px-2 py-0.5 rounded ${
                        p.stock <= 0
                          ? "bg-chilli-100 text-chilli-700"
                          : p.stock <= 10
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {p.stock} porsi
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => refillProductStock(p.id, 15)}
                      className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono font-bold rounded-lg inline-flex items-center gap-1"
                    >
                      <PackagePlus className="w-3.5 h-3.5" />
                      <span>+15</span>
                    </button>
                    <button
                      onClick={() => {
                        setEditingProduct(p);
                        setMenuModalOpen(true);
                      }}
                      title="Edit Menu & Harga"
                      className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg inline-flex align-middle transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(p)}
                      title="Hapus Menu"
                      className="p-1.5 bg-chilli-50 hover:bg-chilli-100 text-chilli-700 rounded-lg inline-flex align-middle transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Riwayat Transaksi + Cetak Ulang & Void */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">
            Riwayat Transaksi Terakhir & Audit
          </h3>
          <p className="text-xs text-slate-500">
            Cetak ulang struk atau batalkan (void) pesanan yang salah input untuk mengembalikan stok
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-alabaster text-slate-500 font-bold uppercase border-b border-slate-200">
              <tr>
                <th className="p-3.5">Antrean</th>
                <th className="p-3.5">Pelanggan / Kasir</th>
                <th className="p-3.5">Metode</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.slice(0, 20).map((o) => {
                const isVoid = o.status === "void";
                return (
                  <tr key={o.id} className={isVoid ? "bg-slate-50/80 opacity-60" : "hover:bg-alabaster/50"}>
                    <td className="p-3.5 font-mono font-bold text-chilli-600">
                      #{o.queueNo}
                      <span className="block text-[10px] text-slate-400 font-normal">
                        {o.dateKey}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="font-bold text-slate-900 block">{o.customerName}</span>
                      <span className="text-[10px] text-slate-500">Kasir: {o.cashierName}</span>
                    </td>
                    <td className="p-3.5 font-mono">{o.paymentMethod}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${
                          isVoid
                            ? "bg-chilli-100 text-chilli-700"
                            : o.status === "completed"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className={`p-3.5 font-mono font-bold tabular-nums ${isVoid ? "line-through" : ""}`}>
                      Rp {(o.total || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => onReprintReceipt(o)}
                        title="Cetak Ulang Struk"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg inline-flex"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                      {!isVoid && (
                        <button
                          onClick={() => handleVoidOrder(o)}
                          title="Batalkan Transaksi & Kembalikan Stok"
                          className="p-1.5 bg-chilli-50 hover:bg-chilli-100 text-chilli-700 rounded-lg inline-flex"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Riwayat Laporan Tutup Shift */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-obsidian-900" />
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Riwayat Tutup Shift Kasir</h3>
            <p className="text-xs text-slate-500">
              Audit kesesuaian uang tunai fisik di laci vs catatan sistem
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-alabaster text-slate-500 font-bold uppercase border-b border-slate-200">
              <tr>
                <th className="p-3.5">Tanggal & Kasir</th>
                <th className="p-3.5">Tunai / QRIS</th>
                <th className="p-3.5">Ekspektasi Laci</th>
                <th className="p-3.5">Fisik Laci</th>
                <th className="p-3.5">Selisih</th>
                <th className="p-3.5">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shifts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-6 text-center text-slate-400">
                    Belum ada laporan tutup shift yang tersimpan.
                  </td>
                </tr>
              ) : (
                shifts.map((s) => (
                  <tr key={s.id} className="hover:bg-alabaster/50 tabular-nums">
                    <td className="p-3.5">
                      <span className="font-mono font-bold text-slate-900 block">{s.dateKey}</span>
                      <span className="text-[11px] text-slate-500 capitalize">{s.cashierName}</span>
                    </td>
                    <td className="p-3.5 font-mono">
                      <div>Tunai: Rp {(s.totalCashSales || 0).toLocaleString("id-ID")}</div>
                      <div className="text-slate-500">
                        QRIS: Rp {(s.totalQrisSales || 0).toLocaleString("id-ID")}
                      </div>
                    </td>
                    <td className="p-3.5 font-mono">
                      Rp {(s.expectedCash || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="p-3.5 font-mono font-bold">
                      Rp {(s.actualCashDrawer || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="p-3.5 font-mono font-bold">
                      <span
                        className={`px-2 py-0.5 rounded ${
                          s.discrepancy === 0
                            ? "bg-emerald-100 text-emerald-700"
                            : s.discrepancy > 0
                            ? "bg-sky-100 text-sky-700"
                            : "bg-chilli-100 text-chilli-700"
                        }`}
                      >
                        {s.discrepancy > 0 ? "+" : ""}
                        Rp {(s.discrepancy || 0).toLocaleString("id-ID")}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-600">{s.notes}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Menu */}
      <MenuFormModal
        isOpen={menuModalOpen}
        editingProduct={editingProduct}
        onClose={() => setMenuModalOpen(false)}
      />
    </div>
  );
}