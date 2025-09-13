import { collection, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";

// Hook that provides a function to delete old entries
export function useAutoDeleteEntries() {
  // Pass in locations array and a callback to refresh locations
  // Pass in locations array, deletionHour, deletionMinute, period ("AM"/"PM"), and a callback to refresh locations
  const deleteOldEntries = async (locations, refreshCallback) => {
    const now = new Date();
    let deletedAny = false;

    for (let loc of locations) {
      const parentId = loc.docId;

      for (let entry of loc.entries) {
        // Compare current time to today's deletion time
        
        // get deletion times
        const deletionHour = parseInt(entry.fourth);
        const deletionMinute = parseInt(entry.fifth);

        // Convert to 24-hour format
        let hour24 = deletionHour;
        if (entry.sixth === "PM" && deletionHour < 12) {
        hour24 += 12;
        }
        if (entry.sixth === "AM" && deletionHour === 12) {
        hour24 = 0;
        }

        // Build today's deletion time
        const deletionTimeToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour24, deletionMinute, 0, 0);

        if (now > deletionTimeToday) {
          try {
            const entryRef = doc(db, "locations", parentId, "entries", entry.id);
            await deleteDoc(entryRef);
            deletedAny = true;
            console.log(`Deleted entry ${entry.id} in document ${parentId} (past deletion time: ${hour24}:${deletionMinute} ${entry.sixth})`);
          } catch (err) {
            console.error("Error deleting entry:", err);
          }
        }
      }
    }

    // If we deleted anything, refresh the locations list
    if (deletedAny && refreshCallback) {
      await refreshCallback();
    }
  };

  return { deleteOldEntries };
}
