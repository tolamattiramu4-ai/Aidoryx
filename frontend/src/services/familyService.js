import { ref, push, set } from "firebase/database";
import { auth, database } from "./firebase";

export const saveFamilyContact = async ({ name, phone, relation }) => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login before adding family contact");
  }

  const contactRef = push(ref(database, `familyContacts/${user.uid}`));

  await set(contactRef, {
    name,
    phone,
    relation,
    createdAt: Date.now(),
  });

  return contactRef.key;
};