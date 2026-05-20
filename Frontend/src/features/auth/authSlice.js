export const authInitialState = {
  user: null,
  token: null,
  status: "idle",
  error: null
};

export function isAdmin(user) {
  return user?.role === "admin";
}
