import { ref, push, set } from "firebase/database";
import { auth, database } from "./firebase";

export const saveEmergencyAlert = async ({ message, latitude, longitude }) => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login before sending emergency alert");
  }

  const mapLink = `https://www.google.com/maps?q=${latitude},${longitude}`;

  const alertRef = push(ref(database, `emergencyAlerts/${user.uid}`));

  await set(alertRef, {
    message,
    latitude,
    longitude,
    mapLink,
    createdAt: Date.now(),
  });

  return alertRef.key;
};