// src/hooks/useAuth.js
import { useState, useEffect } from "react";
import { auth, googleProvider } from "../firebase";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

const allowedDomain = "andrew.cmu.edu";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [isInAdmin, setIsInAdmin] = useState(false);
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(false);

  const signInWithGoogle = async () => {
    try {
      setIsLoadingAdmin(true);
      const result = await signInWithPopup(auth, googleProvider);
      const email = result.user.email;
      if (!email.endsWith(`@${allowedDomain}`)) {
        await signOut(auth);
        setIsLoadingAdmin(false);
        throw new Error(`Only ${allowedDomain} emails are allowed`);
      }
      const adminStatus = await isAdmin(email);
      setIsInAdmin(adminStatus);
      setUser(result.user);
      setError("");
      setIsLoadingAdmin(false);
    } catch (err) {
      setError(err.message);
      setIsLoadingAdmin(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && !currentUser.email.endsWith(`@${allowedDomain}`)) {
        signOut(auth);
        setUser(null);
        setError(`Only ${allowedDomain} emails are allowed`);
        setIsInAdmin(false);
        setIsLoadingAdmin(false);
      } else {
        setUser(currentUser);
        if (currentUser) {
          setIsLoadingAdmin(true);
          const adminStatus = await isAdmin(currentUser.email);
          setIsInAdmin(adminStatus);
          setIsLoadingAdmin(false);
        } else {
          setIsInAdmin(false);
          setIsLoadingAdmin(false);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  return { user, isInAdmin, isLoadingAdmin, error, signInWithGoogle, logout };
}


export const isAdmin = async (email) => {
  const adminDocRef = doc(db, "admins", "adminList");
  const adminSnap = await getDoc(adminDocRef);

  if (adminSnap.exists()) {
    const adminEmails = adminSnap.data().adminEmails || [];
    return adminEmails.includes(email);
  }
  return false;
};