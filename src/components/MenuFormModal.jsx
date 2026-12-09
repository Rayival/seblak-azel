import { useEffect, useState } from "react";
import { X, Save, AlertCircle } from "lucide-react";
import { createProduct, updateProduct } from "../services/posService";

const CATEGORY_OPTIONS = [
  { id: "base", label: "Kuah & Base" },
  { id: "kerupuk", label: "Aneka Kerupuk" },
  { id: "topping", label: "Topping Basah / Daging" },
  { id: "dry", label: "Topping Kering" },
  { id: "drink", label: "Minuman" },
];

export function MenuFormModal({ isOpen, editingProduct, onClose }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("topping");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name || "");
      setCategory(editingProduct.category || "topping");
      setPrice(String(editingProduct.price ?? ""));
      setStock(String(editingProduct.stock ?? ""));
    } else {
      setName("");
      setCategory("topping");
      setPrice("");
      setStock("30");
    }
    setError("");
  }, [editingProduct, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const payload = { name, category, price, stock };
      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
      } else {
        await createProduct(payload);
      }
      onClose();
    } catch (err) {
      setError(err.message || "Gagal menyimpan data menu.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-obsidian-950/75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 bg-obsidian-900 text-white flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 block">
              Menu Master Control
            </span>
            <h3 className="font-extrabold text-sm">
              {editingProduct ? "Edit Menu & Harga" : "Tambah Menu / Topping Baru"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-obsidian-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-chilli-50 border border-chilli-200 text-chilli-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Menu / Topping
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Odeng Korea / Mie Telor"
              className="w-full px-3.5 py-2.5 bg-alabaster border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-chilli-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-alabaster border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-chilli-600 focus:bg-white"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Harga Jual (Rp)
              </label>
              <input
                type="number"
                required
                min="0"
                step="500"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="3500"
                className="w-full px-3.5 py-2.5 bg-alabaster border border-slate-200 rounded-xl text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-chilli-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Stok (Porsi)
              </label>
              <input
                type="number"
                required
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="30"
                className="w-full px-3.5 py-2.5 bg-alabaster border border-slate-200 rounded-xl text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-chilli-600 focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-2 flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 bg-obsidian-900 hover:bg-chilli-600 disabled:opacity-50 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Menyimpan..." : "Simpan Menu"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}