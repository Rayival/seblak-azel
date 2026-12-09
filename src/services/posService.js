import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  increment,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../lib/firebase";

const VALID_CATEGORIES = ["base", "kerupuk", "topping", "dry", "drink"];
const VALID_ORDER_STATUSES = ["pending", "cooking", "completed", "void"];
const VALID_PAYMENT_METHODS = ["Tunai", "QRIS"];

/* =========================================================
   1. CHECKOUT ATOMIK POS (VALIDASI HARGA, STOK & ANTREAN)
   ========================================================= */
export async function executePosCheckout({
  cart,
  customerName,
  orderType,
  spiceLevel,
  notes,
  paymentMethod,
  cashReceived,
  cashierName,
}) {
  if (!Array.isArray(cart) || cart.length === 0) {
    throw new Error("Keranjang pesanan masih kosong.");
  }

  if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
    throw new Error("Metode pembayaran tidak valid.");
  }

  const normalizedSpice = Number(spiceLevel);
  if (Number.isNaN(normalizedSpice) || normalizedSpice < 0 || normalizedSpice > 5) {
    throw new Error("Level pedas harus berada di antara 0 sampai 5.");
  }

  const todayKey = new Date().toISOString().slice(0, 10);
  const counterRef = doc(db, "counters", `queue_${todayKey}`);

  return await runTransaction(db, async (transaction) => {
    // 1. Baca semua dokumen produk terlebih dahulu (aturan wajib Firestore Transaction)
    const productSnapshots = [];
    for (const entry of cart) {
      const qty = Math.floor(Number(entry.qty));
      if (!entry.id || Number.isNaN(qty) || qty <= 0) {
        throw new Error(`Jumlah item "${entry.name || "Unknown"}" tidak valid.`);
      }

      const prodRef = doc(db, "products", entry.id);
      const prodSnap = await transaction.get(prodRef);

      if (!prodSnap.exists()) {
        throw new Error(`Item "${entry.name}" tidak ditemukan di database.`);
      }

      const currentData = prodSnap.data();
      if ((currentData.stock || 0) < qty) {
        throw new Error(
          `Stok "${currentData.name}" tidak mencukupi (Sisa: ${currentData.stock || 0}).`
        );
      }

      productSnapshots.push({
        id: prodSnap.id,
        ref: prodRef,
        data: currentData,
        qty,
      });
    }

    // 2. Baca nomor antrean harian
    const counterSnap = await transaction.get(counterRef);
    const nextNumber = counterSnap.exists() ? (counterSnap.data().seq || 0) + 1 : 1;
    const queueNo = `SA-${String(nextNumber).padStart(3, "0")}`;

    // 3. Hitung ulang total harga langsung dari dokumen server (Zero-Trust Calculation)
    let verifiedTotal = 0;
    const verifiedItems = productSnapshots.map(({ id, data, qty }) => {
      const unitPrice = Number(data.price) || 0;
      const subtotal = unitPrice * qty;
      verifiedTotal += subtotal;
      return {
        id,
        name: data.name,
        category: data.category,
        price: unitPrice,
        qty,
        subtotal,
      };
    });

    const paidAmount =
      paymentMethod === "Tunai" ? Number(cashReceived) || 0 : verifiedTotal;

    if (paymentMethod === "Tunai" && paidAmount < verifiedTotal) {
      throw new Error("Nominal uang tunai kurang dari total tagihan.");
    }

    // 4. Mutasi atomik: kurangi stok, perbarui counter antrean, simpan dokumen order
    for (const { ref, data, qty } of productSnapshots) {
      transaction.update(ref, { stock: (data.stock || 0) - qty });
    }

    transaction.set(
      counterRef,
      { seq: nextNumber, date: todayKey, updatedAtMs: Date.now() },
      { merge: true }
    );

    const newOrderRef = doc(db, "orders", `ORD-${Date.now()}-${nextNumber}`);
    const orderPayload = {
      queueNo,
      dateKey: todayKey,
      customerName: (customerName || "").trim() || "Pelanggan Umum",
      orderType: orderType || "Dine In",
      spiceLevel: normalizedSpice,
      notes: (notes || "").trim() || "-",
      items: verifiedItems,
      total: verifiedTotal,
      paymentMethod,
      cashReceived: paidAmount,
      changeAmount: paymentMethod === "Tunai" ? paidAmount - verifiedTotal : 0,
      cashierName: cashierName || "Kasir",
      status: "pending",
      createdAt: serverTimestamp(),
      createdAtMs: Date.now(),
    };

    transaction.set(newOrderRef, orderPayload);

    return { id: newOrderRef.id, ...orderPayload };
  });
}

/* =========================================================
   2. UPDATE STATUS ANTREAN DAPUR & RESTOCK CEPAT
   ========================================================= */
export async function advanceOrderStatus(orderId, nextStatus) {
  if (!orderId) throw new Error("ID pesanan tidak valid.");
  if (!VALID_ORDER_STATUSES.includes(nextStatus)) {
    throw new Error("Status pesanan tidak valid.");
  }

  const orderRef = doc(db, "orders", orderId);
  await updateDoc(orderRef, {
    status: nextStatus,
    updatedAtMs: Date.now(),
  });
}

export async function refillProductStock(productId, addQty) {
  const qty = Math.floor(Number(addQty));
  if (!productId || Number.isNaN(qty) || qty <= 0) {
    throw new Error("Jumlah restock harus lebih dari 0.");
  }

  const prodRef = doc(db, "products", productId);
  await updateDoc(prodRef, {
    stock: increment(qty),
    updatedAtMs: Date.now(),
  });
}

/* =========================================================
   3. CRUD MENU & HARGA (KHUSUS OWNER)
   ========================================================= */
export async function createProduct({ name, category, price, stock }) {
  const cleanName = (name || "").trim();
  const numPrice = Math.floor(Number(price));
  const numStock = Math.floor(Number(stock));

  if (!cleanName) throw new Error("Nama menu tidak boleh kosong.");
  if (!VALID_CATEGORIES.includes(category)) throw new Error("Kategori menu tidak valid.");
  if (Number.isNaN(numPrice) || numPrice < 0) throw new Error("Harga tidak valid.");
  if (Number.isNaN(numStock) || numStock < 0) throw new Error("Stok awal tidak valid.");

  const docRef = await addDoc(collection(db, "products"), {
    name: cleanName,
    category,
    price: numPrice,
    stock: numStock,
    createdAtMs: Date.now(),
    updatedAtMs: Date.now(),
  });

  return docRef.id;
}

export async function updateProduct(productId, { name, category, price, stock }) {
  if (!productId) throw new Error("ID produk tidak valid.");

  const cleanName = (name || "").trim();
  const numPrice = Math.floor(Number(price));
  const numStock = Math.floor(Number(stock));

  if (!cleanName) throw new Error("Nama menu tidak boleh kosong.");
  if (!VALID_CATEGORIES.includes(category)) throw new Error("Kategori menu tidak valid.");
  if (Number.isNaN(numPrice) || numPrice < 0) throw new Error("Harga tidak valid.");
  if (Number.isNaN(numStock) || numStock < 0) throw new Error("Stok tidak valid.");

  const prodRef = doc(db, "products", productId);
  await updateDoc(prodRef, {
    name: cleanName,
    category,
    price: numPrice,
    stock: numStock,
    updatedAtMs: Date.now(),
  });
}

export async function deleteProduct(productId) {
  if (!productId) throw new Error("ID produk tidak valid.");
  await deleteDoc(doc(db, "products", productId));
}

/* =========================================================
   4. VOID / BATALKAN PESANAN ATOMIK (KEMBALIKAN STOK)
   ========================================================= */
export async function voidOrderWithRestock(orderId, reason, actorName) {
  if (!orderId) throw new Error("ID transaksi tidak valid.");

  const orderRef = doc(db, "orders", orderId);

  await runTransaction(db, async (transaction) => {
    const orderSnap = await transaction.get(orderRef);
    if (!orderSnap.exists()) {
      throw new Error("Transaksi tidak ditemukan.");
    }

    const orderData = orderSnap.data();
    if (orderData.status === "void") {
      throw new Error("Transaksi ini sudah dibatalkan sebelumnya.");
    }

    // Baca semua dokumen produk yang ada di pesanan sebelum mutasi
    const itemSnaps = [];
    for (const item of orderData.items || []) {
      if (!item.id) continue;
      const prodRef = doc(db, "products", item.id);
      const prodSnap = await transaction.get(prodRef);
      if (prodSnap.exists()) {
        itemSnaps.push({
          ref: prodRef,
          currentStock: prodSnap.data().stock || 0,
          qty: Number(item.qty) || 0,
        });
      }
    }

    // Kembalikan stok dan tandai pesanan sebagai void
    for (const item of itemSnaps) {
      transaction.update(item.ref, {
        stock: item.currentStock + item.qty,
        updatedAtMs: Date.now(),
      });
    }

    transaction.update(orderRef, {
      status: "void",
      voidReason: (reason || "").trim() || "Dibatalkan oleh Owner",
      voidBy: actorName || "Owner",
      voidAtMs: Date.now(),
    });
  });
}

/* =========================================================
   5. TUTUP SHIFT & REKAP LACI KAS
   ========================================================= */
export async function saveShiftClosing({
  dateKey,
  cashierName,
  openingCash,
  totalCashSales,
  totalQrisSales,
  totalOrdersCount,
  actualCashDrawer,
  notes,
}) {
  const opening = Number(openingCash);
  const actual = Number(actualCashDrawer);

  if (Number.isNaN(opening) || opening < 0) {
    throw new Error("Nominal modal awal tidak valid.");
  }
  if (Number.isNaN(actual) || actual < 0) {
    throw new Error("Nominal uang fisik di laci tidak valid.");
  }

  const cashSales = Number(totalCashSales) || 0;
  const qrisSales = Number(totalQrisSales) || 0;
  const expectedCash = opening + cashSales;
  const discrepancy = actual - expectedCash;

  const payload = {
    dateKey: dateKey || new Date().toISOString().slice(0, 10),
    cashierName: cashierName || "Kasir",
    openingCash: opening,
    totalCashSales: cashSales,
    totalQrisSales: qrisSales,
    totalRevenue: cashSales + qrisSales,
    totalOrdersCount: Number(totalOrdersCount) || 0,
    expectedCash,
    actualCashDrawer: actual,
    discrepancy,
    notes: (notes || "").trim() || "-",
    closedAt: serverTimestamp(),
    closedAtMs: Date.now(),
  };

  const docRef = await addDoc(collection(db, "shifts"), payload);
  return { id: docRef.id, ...payload };
}