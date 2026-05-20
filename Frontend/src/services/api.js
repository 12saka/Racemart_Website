import { environment } from "../app/config/environment";
import { STORAGE_KEYS } from "../app/config/constants";

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.auth));
  } catch {
    return null;
  }
}

export async function apiRequest(path, options = {}) {
  const session = getSession();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (session?.token) {
    headers.Authorization = `Bearer ${session.token}`;
  }

  const response = await fetch(`${environment.apiBaseUrl}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || payload.success === false) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      payload?.error ||
      "Request failed.";
    throw new Error(Array.isArray(message) ? message.join(", ") : message);
  }

  return payload.data ?? payload;
}

export function toCartItems(apiCart) {
  return (apiCart?.items || []).map((item) => ({
    ...item.product,
    quantity: item.quantity
  }));
}
