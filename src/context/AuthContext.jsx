import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [staffName, setStaffName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userRef = doc(db, "users", firebaseUser.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          const data = snap.data();
          setRole(data.role || "cashier");
          setStaffName(data.name || firebaseUser.email.split("@")[0]);
        } else {
          const defaultRole = firebaseUser.email.includes("owner") ? "owner" : "cashier";
          const defaultName = firebaseUser.email.split("@")[0];
          await setDoc(userRef, {
            email: firebaseUser.email,
            name: defaultName,
            role: defaultRole,
          });
          setRole(defaultRole);
          setStaffName(defaultName);
        }
        setUser(firebaseUser);
      } else {
        setUser(null);
        setRole(null);
        setStaffName("");
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, role, staffName, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);