import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export async function seedInitialProducts() {
  const initialMenu = [
    { id: "m1", name: "Base Seblak Original", category: "base", price: 8000, stock: 99 },
    { id: "m2", name: "Base Seblak Kuah Sori", category: "base", price: 9000, stock: 50 },
    { id: "k1", name: "Kerupuk Mawar Merah", category: "kerupuk", price: 2000, stock: 45 },
    { id: "k2", name: "Kerupuk Keong", category: "kerupuk", price: 2000, stock: 30 },
    { id: "k3", name: "Kerupuk Tangga", category: "kerupuk", price: 2000, stock: 25 },
    { id: "t1", name: "Bakso Sapi Premium", category: "topping", price: 3500, stock: 40 },
    { id: "t2", name: "Sosis Ayam Jumbo", category: "topping", price: 3000, stock: 25 },
    { id: "t3", name: "Dumpling Keju", category: "topping", price: 4000, stock: 15 },
    { id: "t4", name: "Chikuwa Fish Cake", category: "topping", price: 3500, stock: 20 },
    { id: "t5", name: "Telur Ayam Utuh", category: "topping", price: 3000, stock: 50 },
    { id: "t6", name: "Ceker Pedas Empuk", category: "topping", price: 4000, stock: 12 },
    { id: "d1", name: "Cuanki Lidah Crispy", category: "dry", price: 2500, stock: 60 },
    { id: "d2", name: "Cuanki Tahu", category: "dry", price: 2000, stock: 35 },
    { id: "d3", name: "Sukro Cikur Renyah", category: "dry", price: 2000, stock: 80 },
    { id: "dr1", name: "Es Teh Manis Jumbo", category: "drink", price: 4000, stock: 100 },
    { id: "dr2", name: "Es Jeruk Peras", category: "drink", price: 5000, stock: 40 },
  ];

  for (const item of initialMenu) {
    const ref = doc(db, "products", item.id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, item);
    }
  }
}