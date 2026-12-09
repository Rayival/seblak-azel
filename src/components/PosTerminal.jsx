import { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Flame,
  Banknote,
  QrCode,
  AlertTriangle,
} from "lucide-react";
import { executePosCheckout } from "../services/posService";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = [
  { id: "all", label: "Semua Item" },
  { id: "base", label: "Kuah & Base" },
  { id: "kerupuk", label: "Kerupuk" },
  { id: "topping", label: "Topping Basah" },
  { id: "dry", label: "Topping Kering" },
  { id: "drink", label: "Minuman" },
];

const SPICE_LABELS = [
  "Level 0 — Original Gurih",
  "Level 1 — Pedas Ringan",
  "Level 2 — Pedas Sedang",
  "Level 3 — Pedas Mantap",
  "Level 4 — Extra Pedas",
  "Level 5 — Pedas Maksimal",
];

export function PosTerminal({ products, onOrderSuccess }) {
  const { staffName } = useAuth();
  const [selectedCat, setSelectedCat] = useState("all");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);

  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState("Dine In - Meja 1");
  const [spiceLevel, setSpiceLevel] = useState(2);
  const [notes, setNotes] = useState("");
  const [cashReceived, setCashReceived] = useState("");
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCat === "all" || p.category === selectedCat;
      const matchQuery = p.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [products, selectedCat, search]);

  const totalAmount = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.qty, 0),
    [cart]
  );

  const changeDue = useMemo(() => {
    const cash = Number(cashReceived) || 0;
    return cash > totalAmount ? cash - totalAmount : 0;
  }, [cashReceived, totalAmount]);

  const addToCart = (product) => {
    if (product.stock <= 0) return;
    setErrorMsg("");
    setCart((prev) => {
      const found = prev.find((i) => i.id === product.id);
      if (found) {
        if (found.qty >= product.stock) return prev;
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    const masterProd = products.find((p) => p.id === id);
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nextQty = item.qty + delta;
          if (masterProd && nextQty > masterProd.stock) return item;
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0)
    );
  };

  const handleCheckout = async (method) => {
    setErrorMsg("");
    setProcessing(true);
    try {
      const createdOrder = await executePosCheckout({
        cart,
        customerName,
        orderType,
        spiceLevel,
        notes,
        paymentMethod: method,
        cashReceived: method === "Tunai" ? cashReceived : totalAmount,
        cashierName: staffName,
      });

      setCart([]);
      setCustomerName("");
      setNotes("");
      setCashReceived("");
      onOrderSuccess(createdOrder);
    } catch (err) {
      setErrorMsg(err.message || "Gagal memproses transaksi.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 xl:col-span-8 bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-slate-900 text-base">
              Racikan & Topping Seblak
            </h2>
            <p className="text-xs text-slate-500">
              Ketuk item untuk menambahkan ke keranjang transaksi
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kerupuk, bakso, cuanki..."
              className="w-full pl-9 pr-3 py-2 bg-alabaster border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-chilli-600"
            />
          </div>
        </div>

        <div className="px-4 py-2.5 bg-alabaster border-b border-slate-200/80 flex gap-1.5 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(cat.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                selectedCat === cat.id
                  ? "bg-obsidian-900 text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="p-4 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 overflow-y-auto max-h-[calc(100vh-15rem)]">
          {filteredProducts.map((item) => {
            const inCart = cart.find((c) => c.id === item.id);
            const isOut = item.stock <= 0;

            return (
              <button
                key={item.id}
                type="button"
                disabled={isOut}
                onClick={() => addToCart(item)}
                className={`text-left p-3.5 rounded-xl border transition flex flex-col justify-between min-h-[108px] ${
                  isOut
                    ? "bg-slate-100 border-slate-200 opacity-50 cursor-not-allowed"
                    : inCart
                    ? "bg-chilli-50/70 border-chilli-500 ring-1 ring-chilli-500"
                    : "bg-alabaster/60 border-slate-200 hover:border-slate-400 hover:bg-white"
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    {item.category}
                  </span>
                  {inCart && (
                    <span className="px-2 py-0.5 rounded-md bg-chilli-600 text-white font-mono text-[11px] font-bold tabular-nums">
                      {inCart.qty}x
                    </span>
                  )}
                </div>

                <div className="my-1.5">
                  <div className="font-bold text-slate-900 text-xs sm:text-sm leading-snug">
                    {item.name}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                  <span className="font-mono font-extrabold text-xs text-chilli-600 tabular-nums">
                    Rp {item.price.toLocaleString("id-ID")}
                  </span>
                  <span
                    className={`font-mono text-[10px] font-semibold tabular-nums ${
                      item.stock <= 5 ? "text-amber-600" : "text-slate-500"
                    }`}
                  >
                    {isOut ? "HABIS" : `Sisa ${item.stock}`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 xl:col-span-4 bg-obsidian-900 text-white rounded-2xl flex flex-col overflow-hidden border border-obsidian-800">
        <div className="p-4 border-b border-obsidian-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 block">
              Active Order Ticket
            </span>
            <h3 className="font-extrabold text-base">Rincian Pesanan Kasir</h3>
          </div>
          {cart.length > 0 && (
            <button
              onClick={() => setCart([])}
              className="text-xs text-slate-400 hover:text-chilli-500 flex items-center gap-1 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Kosongkan</span>
            </button>
          )}
        </div>

        <div className="p-3.5 bg-obsidian-950/60 border-b border-obsidian-800 grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              Nama Pelanggan
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Contoh: Teh Rina"
              className="w-full px-3 py-1.5 bg-obsidian-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-chilli-500"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              Layanan / Meja
            </label>
            <select
              value={orderType}
              onChange={(e) => setOrderType(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-obsidian-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-chilli-500"
            >
              <option value="Dine In - Meja 1">Dine In — Meja 1</option>
              <option value="Dine In - Meja 2">Dine In — Meja 2</option>
              <option value="Dine In - Meja 3">Dine In — Meja 3</option>
              <option value="Dine In - Meja 4">Dine In — Meja 4</option>
              <option value="Takeaway">Bungkus (Takeaway)</option>
            </select>
          </div>
        </div>

        <div className="flex-grow p-3.5 space-y-2 overflow-y-auto max-h-64">
          {cart.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              Belum ada item dipilih. Pilih base kuah & topping di panel kiri.
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between bg-obsidian-800/80 px-3 py-2 rounded-xl border border-slate-800 text-xs"
              >
                <div className="pr-2 flex-grow">
                  <div className="font-bold text-slate-100">{item.name}</div>
                  <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                    Rp {item.price.toLocaleString("id-ID")}
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-obsidian-950 px-2 py-1 rounded-lg border border-slate-800">
                  <button
                    onClick={() => updateQty(item.id, -1)}
                    className="text-slate-400 hover:text-white"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono font-bold w-5 text-center tabular-nums">
                    {item.qty}
                  </span>
                  <button
                    onClick={() => updateQty(item.id, 1)}
                    className="text-slate-400 hover:text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="w-20 text-right font-mono font-bold text-amber-400 tabular-nums">
                  Rp {(item.price * item.qty).toLocaleString("id-ID")}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-3.5 border-t border-obsidian-800 bg-obsidian-950/50 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-chilli-500" />
              <span>Tingkat Pedas</span>
            </span>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-chilli-600/20 text-chilli-400 border border-chilli-600/40">
              {SPICE_LABELS[spiceLevel]}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="5"
            value={spiceLevel}
            onChange={(e) => setSpiceLevel(Number(e.target.value))}
            className="w-full accent-chilli-600 cursor-pointer"
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan dapur: kuah nyemek, pisah kerupuk, dll..."
            className="w-full px-3 py-1.5 bg-obsidian-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-chilli-500"
          />
        </div>

        <div className="p-4 border-t border-obsidian-800 bg-obsidian-950 space-y-3">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-chilli-600/20 border border-chilli-500 text-chilli-300 text-[11px] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex justify-between items-baseline">
            <span className="text-xs text-slate-400 font-semibold">TOTAL TAGIHAN</span>
            <span className="text-2xl font-mono font-extrabold text-amber-400 tabular-nums">
              Rp {totalAmount.toLocaleString("id-ID")}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 items-center bg-obsidian-900 p-2.5 rounded-xl border border-obsidian-800">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400">
                Uang Tunai Diterima
              </label>
              <input
                type="number"
                value={cashReceived}
                onChange={(e) => setCashReceived(e.target.value)}
                placeholder="0"
                className="w-full mt-0.5 bg-transparent font-mono font-bold text-sm text-white focus:outline-none tabular-nums"
              />
            </div>
            <div className="text-right border-l border-obsidian-800 pl-2">
              <span className="block text-[10px] font-mono uppercase text-slate-400">
                Kembalian
              </span>
              <span className="font-mono font-bold text-sm text-emerald-400 tabular-nums">
                Rp {changeDue.toLocaleString("id-ID")}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              disabled={processing || cart.length === 0}
              onClick={() => handleCheckout("Tunai")}
              className="py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
            >
              <Banknote className="w-4 h-4" />
              <span>Bayar Tunai</span>
            </button>
            <button
              disabled={processing || cart.length === 0}
              onClick={() => handleCheckout("QRIS")}
              className="py-3 bg-chilli-600 hover:bg-chilli-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              <span>Bayar QRIS</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}