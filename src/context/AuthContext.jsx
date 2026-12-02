import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext(null);

// An account is an admin only if a document exists at admins/{uid} in Firestore.
// Those documents are created by hand in the Firebase Console, and Firestore
// rules (firestore.rules) stop anyone from creating one from the browser.
const checkIsAdmin = async (user) => {
  if (!user) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (err) {
    console.error('Admin check failed:', err);
    return false;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      setUser(firebaseUser);
      setIsAdmin(await checkIsAdmin(firebaseUser));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Signs in, then signs straight back out if the account is not an admin,
  // so a non-admin account never stays logged in on the site.
  const login = async (email, password) => {
    const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password);
    const admin = await checkIsAdmin(firebaseUser);
    if (!admin) {
      await signOut(auth);
      const err = new Error('This account does not have owner access.');
      err.code = 'auth/not-admin';
      throw err;
    }
    setIsAdmin(true);
    return firebaseUser;
  };

  const logout = () => signOut(auth);

  const resetPassword = (email) => sendPasswordResetEmail(auth, email);

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, login, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
