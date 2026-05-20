import { STORAGE_KEYS } from "../app/config/constants";
import { apiRequest } from "./api";

function read(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const authService = {
  getSession() {
    return read(STORAGE_KEYS.auth, null);
  },

  async register(payload) {
    const session = await apiRequest("/auth/register", {
      method: "POST",
      body: payload
    });
    write(STORAGE_KEYS.auth, session);
    return session;
  },

  async login({ email, password }) {
    const session = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password }
    });
    write(STORAGE_KEYS.auth, session);
    return session;
  },

  async me() {
    return apiRequest("/auth/me");
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.auth);
  }
};
