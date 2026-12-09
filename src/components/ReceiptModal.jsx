import { useState } from "react";
import { Printer, X, Receipt } from "lucide-react";

export function ReceiptModal({ order, onClose }) {
  const [paperSize, setPaperSize] = useState("58mm"); // '58mm' | '80mm'

  if (!order) return null;

  const formattedTime = new Date(order.createdAtMs || Date.now()).toLocaleString(
    "id-ID",
    {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  return (
    <div className="fixed inset-0 bg-obsidian-950/75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 overflow-hidden shadow-xl">
        {/* Toolbar Preview (Tidak Ikut Tercetak) */}
        <div className="no-print px-4 py-3 bg-obsidian-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold">Pratinjau Struk Thermal</span>
          </div>

          <div className="flex items-center gap-1 bg-obsidian-950 p-0.5 rounded-lg border border-obsidian-800 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setPaperSize("58mm")}
              className={`px-2 py-1 rounded-md font-bold transition ${
                paperSize === "58mm"
                  ? "bg-chilli-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              58mm
            </button>
            <button
              type="button"
              onClick={() => setPaperSize("80mm")}
              className={`px-2 py-1 rounded-md font-bold transition ${
                paperSize === "80mm"
                  ? "bg-chilli-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              80mm
            </button>
          </div>
        </div>

        {/* Area Preview di Layar */}
        <div className="p-5 bg-alabaster flex justify-center max-h-[70vh] overflow-y-auto">
          <div
            id="printable-receipt"
            className={`bg-white text-black font-mono text-[11px] leading-snug p-3 border border-slate-200 shadow-sm ${
              paperSize === "80mm" ? "thermal-80mm w-[72mm]" : "w-[52mm]"
            }`}
          >
            {/* Header Toko */}
            <div className="text-center border-b border-dashed border-black pb-2 mb-2">
              <div className="font-extrabold text-sm tracking-wider uppercase">
                SEBLAK AZEL
              </div>
              <div className="text-[10px]">Struk Pembayaran Resmi</div>
            </div>

            {/* Metadata Transaksi */}
            <div className="space-y-0.5 text-[10px] border-b border-dashed border-black pb-2 mb-2">
              <div className="flex justify-between font-bold text-xs">
                <span>ANTREAN</span>
                <span>#{order.queueNo}</span>
              </div>
              <div className="flex justify-between">
                <span>Waktu</span>
                <span className="tabular-nums">{formattedTime}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Plg</span>
                <span className="truncate text-right">{order.customerName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Tipe</span>
                <span className="truncate text-right">{order.orderType}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Kasir</span>
                <span className="truncate text-right capitalize">
                  {order.cashierName}
                </span>
              </div>
            </div>

            {/* Daftar Item (Format 2 Baris Anti Terpotong) */}
            <div className="border-b border-dashed border-black pb-2 mb-2 space-y-1.5">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="tabular-nums">
                  <div className="font-bold break-words">{item.name}</div>
                  <div className="flex justify-between text-[10px]">
                    <span>
                      {item.qty} x {(item.price || 0).toLocaleString("id-ID")}
                    </span>
                    <span className="font-bold">
                      {(item.subtotal || 0).toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
              ))}

              <div className="pt-1.5 mt-1 border-t border-dotted border-black text-[10px] font-bold">
                <div>LEVEL PEDAS: LEVEL {order.spiceLevel}</div>
                {order.notes && order.notes !== "-" && (
                  <div className="font-normal break-words">
                    Cat: {order.notes}
                  </div>
                )}
              </div>
            </div>

            {/* Total & Pembayaran */}
            <div className="space-y-0.5 tabular-nums text-[11px] border-b border-dashed border-black pb-2 mb-2">
              <div className="flex justify-between font-extrabold text-xs">
                <span>TOTAL</span>
                <span>Rp {(order.total || 0).toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span>Bayar ({order.paymentMethod})</span>
                <span>
                  Rp{" "}
                  {(order.paymentMethod === "Tunai"
                    ? order.cashReceived || 0
                    : order.total || 0
                  ).toLocaleString("id-ID")}
                </span>
              </div>
              {order.paymentMethod === "Tunai" && (
                <div className="flex justify-between text-[10px] font-bold">
                  <span>Kembali</span>
                  <span>
                    Rp {(order.changeAmount || 0).toLocaleString("id-ID")}
                  </span>
                </div>
              )}
            </div>

            {/* Footer Struk */}
            <div className="text-center text-[10px] pt-1">
              <div className="font-bold">Terima Kasih!</div>
              <div>Pedas Gurih Bikin Nagih</div>
            </div>
          </div>
        </div>

        {/* Tombol Aksi Modal */}
        <div className="no-print p-4 bg-white border-t border-slate-200 flex gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 py-2.5 bg-obsidian-900 hover:bg-chilli-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Struk ({paperSize})</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            <X className="w-4 h-4" />
            <span>Tutup</span>
          </button>
        </div>
      </div>
    </div>
  );
}