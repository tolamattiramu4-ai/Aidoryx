import { auth } from "./firebase";

const API_BASE_URL = "http://127.0.0.1:8000/api";

export async function secureFetch(endpoint, options = {}) {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("Please login first.");
  }

  await currentUser.reload();

  if (!currentUser.emailVerified) {
    throw new Error("Please verify your email before accessing this feature.");
  }

  const token = await currentUser.getIdToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || data.message || "Request failed");
  }

  return data;
}