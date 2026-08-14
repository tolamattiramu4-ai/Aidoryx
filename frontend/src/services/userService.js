import { ref, set } from "firebase/database";
import { database } from "./firebase";

export const saveUserProfile = async (user, extraData = {}) => {
  if (!user) {
    throw new Error("User not found");
  }

  await set(ref(database, `users/${user.uid}`), {
    uid: user.uid,
    name: extraData.name || user.displayName || "",
    email: user.email || "",
    phone: extraData.phone || "",
    city: extraData.city || "",
    createdAt: Date.now(),
  });
};