import React, { useState } from "react";
import { db } from "../firebase";
import { collection, doc, setDoc, addDoc, serverTimestamp } from "firebase/firestore";

export function useAddLocations() {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const addLocation = async (user, dataDict, docId) => {
    if (!user) {
      setStatus("User must be logged in to submit data");
      return;
    }

    // if (!text.trim()) {
    //   setStatus("Location cannot be empty");
    //   return;
    // }

    if (!docId || !docId.trim()) {
      setStatus("A document ID must be provided for the parent document.");
      return;
    }

    try {
      setLoading(true);

      // ✅ Reference to the parent document
      const parentDocRef = doc(db, "locations", docId);

      // ✅ Ensure the parent document exists and has `name` = docId
      await setDoc(parentDocRef, { name: docId }, { merge: true });

      // ✅ Add a new document in the subcollection "entries"
      const subColRef = collection(parentDocRef, "entries");
      const docRef = await addDoc(subColRef, {
        ...dataDict,
        userId: user.uid,
        email: user.email,
        createdAt: serverTimestamp(),
      });

      setStatus(`Location entry added to document: ${docId}, entry ID: ${docRef.id}`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return { addLocation, status, loading };
}
