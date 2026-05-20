export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function validatePassword(password) {
  return String(password).length >= 8;
}

export function validateRequired(value) {
  return String(value || "").trim().length > 0;
}
