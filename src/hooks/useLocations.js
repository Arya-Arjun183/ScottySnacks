import { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { useAutoDeleteEntries } from "./useAutoDeleteEntries";

export function useLocations() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const { deleteOldEntries } = useAutoDeleteEntries();

  const fetchLocations = async () => {
    setLoading(true);
    try {
      const parentColRef = collection(db, "locations");
      const parentDocsSnapshot = await getDocs(parentColRef);

      const allLocations = [];

      for (let parentDoc of parentDocsSnapshot.docs) {
        const parentId = parentDoc.id;
        const entriesColRef = collection(db, "locations", parentId, "entries");
        const entriesSnapshot = await getDocs(query(entriesColRef, orderBy("createdAt", "desc")));

        const entries = entriesSnapshot.docs.map((entryDoc) => ({
          id: entryDoc.id,
          ...entryDoc.data(),
        }));

        allLocations.push({
          docId: parentId,
          entries,
        });
      }

      setLocations(allLocations);

      // ✅ Delete entries older than 30 minutes
      await deleteOldEntries(allLocations, fetchLocations);

    } catch (err) {
      console.error("Error fetching locations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);
  console.log(locations)
  return { locations, loading, refreshLocations: fetchLocations };
}
