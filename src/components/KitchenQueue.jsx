import { Flame, CheckCircle2, Clock } from "lucide-react";
import { advanceOrderStatus } from "../services/posService";

export function KitchenQueue({ orders }) {
  const activeOrders = orders.filter(
    (o) => o.status !== "completed" && o.status !== "void"
  );

  return (
    <div className="max-w-[1600px] mx-auto p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-xl font-extrabold text-slate-900">
          Antrean Masak Dapur (Real-Time)
        </h2>
        <p className="text-xs text-slate-500">
          Pesanan otomatis muncul saat kasir menyelesaikan pembayaran
        </p>
      </div>

      {activeOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-slate-400 text-sm">
          Tidak ada antrean pesanan aktif saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {activeOrders.map((order) => {
            const isCooking = order.status === "cooking";
            return (
              <div
                key={order.id}
                className={`bg-white rounded-2xl border-2 p-4 flex flex-col justify-between ${
                  isCooking ? "border-amber-500" : "border-slate-200"
                }`}
              >
                <div>
                  <div className="flex justify-between items-start pb-3 border-b border-slate-100">
                    <div>
                      <span className="font-mono font-extrabold text-lg text-chilli-600">
                        #{order.queueNo}
                      </span>
                      <div className="text-xs font-bold text-slate-800">
                        {order.customerName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {order.orderType}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-chilli-50 text-chilli-700 font-mono font-bold text-xs flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" />
                      LVL {order.spiceLevel}
                    </span>
                  </div>

                  {order.notes && order.notes !== "-" && (
                    <div className="my-2.5 p-2 rounded-lg bg-amber-50 text-amber-900 text-xs font-medium">
                      Catatan: {order.notes}
                    </div>
                  )}

                  <ul className="my-3 space-y-1.5 text-xs">
                    {(order.items || []).map((item, idx) => (
                      <li
                        key={idx}
                        className="flex justify-between items-center py-1 border-b border-slate-100 last:border-none"
                      >
                        <span className="font-semibold text-slate-800">
                          {item.name}
                        </span>
                        <span className="font-mono font-bold text-slate-900 tabular-nums">
                          x{item.qty}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  {!isCooking ? (
                    <button
                      onClick={() => advanceOrderStatus(order.id, "cooking")}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition"
                    >
                      <Clock className="w-4 h-4" />
                      <span>Mulai Masak</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => advanceOrderStatus(order.id, "completed")}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Selesai Disajikan</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}