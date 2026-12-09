import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  limit,
} from "firebase/firestore";
import { db } from "./lib/firebase";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LoginScreen } from "./components/LoginScreen";
import { Navbar } from "./components/Navbar";
import { PosTerminal } from "./components/PosTerminal";
import { KitchenQueue } from "./components/KitchenQueue";
import { OwnerDashboard } from "./components/OwnerDashboard";
import { ReceiptModal } from "./components/ReceiptModal";
import { ShiftClosingModal } from "./components/ShiftClosingModal";

function MainWorkspace() {
  const { user, role, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("pos");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [receiptOrder, setReceiptOrder] = useState(null);
  const [shiftModalOpen, setShiftModalOpen] = useState(false);

  useEffect(() => {
    if (!user) return;

    const unsubProducts = onSnapshot(collection(db, "products"), (snap) => {
      setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const ordersQuery = query(
      collection(db, "orders"),
      orderBy("createdAtMs", "desc"),
      limit(150)
    );
    const unsubOrders = onSnapshot(ordersQuery, (snap) => {
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const shiftsQuery = query(
      collection(db, "shifts"),
      orderBy("closedAtMs", "desc"),
      limit(30)
    );
    const unsubShifts = onSnapshot(shiftsQuery, (snap) => {
      setShifts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubProducts();
      unsubOrders();
      unsubShifts();
    };
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-alabaster flex items-center justify-center text-xs font-mono text-slate-500">
        MEMUAT TERMINAL SEBLAK AZEL...
      </div>
    );
  }

  if (!user) return <LoginScreen />;

  const activeQueueCount = orders.filter(
    (o) => o.status !== "completed" && o.status !== "void"
  ).length;

  return (
    <div className="min-h-screen bg-alabaster flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeQueueCount={activeQueueCount}
        onOpenShiftModal={() => setShiftModalOpen(true)}
      />

      <main className="flex-grow">
        {activeTab === "pos" && (
          <PosTerminal
            products={products}
            onOrderSuccess={(newOrder) => setReceiptOrder(newOrder)}
          />
        )}
        {activeTab === "queue" && <KitchenQueue orders={orders} />}
        {activeTab === "owner" && role === "owner" && (
          <OwnerDashboard
            orders={orders}
            products={products}
            shifts={shifts}
            onReprintReceipt={(order) => setReceiptOrder(order)}
          />
        )}
      </main>

      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
      <ShiftClosingModal
        isOpen={shiftModalOpen}
        orders={orders}
        onClose={() => setShiftModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainWorkspace />
    </AuthProvider>
  );
}