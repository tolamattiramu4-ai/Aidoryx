import { ref, push, set, get } from "firebase/database";
import { auth, database } from "./firebase";

export const saveComplaint = async ({
  name,
  category,
  location,
  description,
}) => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login before submitting complaint");
  }

  const complaintRef = push(ref(database, `complaints/${user.uid}`));

  await set(complaintRef, {
    name,
    category,
    location,
    description,
    status: "Pending",
    createdAt: Date.now(),
    userId: user.uid,
  });

  return complaintRef.key;
};

// Fetch all complaints from all users (public view)
export const getAllComplaints = async () => {
  try {
    const complaintsRef = ref(database, "complaints");
    const snapshot = await get(complaintsRef);

    if (!snapshot.exists()) {
      return [];
    }

    const allComplaints = [];
    const data = snapshot.val();

    // Flatten the nested structure
    Object.keys(data).forEach((userId) => {
      Object.keys(data[userId]).forEach((complaintId) => {
        allComplaints.push({
          id: complaintId,
          userId,
          ...data[userId][complaintId],
        });
      });
    });

    // Sort by createdAt descending (newest first)
    return allComplaints.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error("Error fetching complaints:", error);
    return [];
  }
};

// Fetch user's own complaints
export const getUserComplaints = async () => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login to view your complaints");
  }

  try {
    const userComplaintsRef = ref(database, `complaints/${user.uid}`);
    const snapshot = await get(userComplaintsRef);

    if (!snapshot.exists()) {
      return [];
    }

    const complaints = [];
    const data = snapshot.val();

    Object.keys(data).forEach((complaintId) => {
      complaints.push({
        id: complaintId,
        ...data[complaintId],
      });
    });

    return complaints.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error("Error fetching user complaints:", error);
    return [];
  }
};