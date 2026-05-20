import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authService.getSession());
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    if (!session?.token) return;

    authService
      .me()
      .then((user) => setSession((current) => (current ? { ...current, user } : current)))
      .catch(() => {
        authService.logout();
        setSession(null);
      });
  }, [session?.token]);

  const value = useMemo(
    () => ({
      user: session?.user || null,
      token: session?.token || null,
      error,
      status,
      isAuthenticated: Boolean(session?.token),
      isAdmin: session?.user?.role === "admin",
      async login(credentials) {
        setError("");
        setStatus("loading");
        try {
          const nextSession = await authService.login(credentials);
          setSession(nextSession);
          setStatus("authenticated");
          return nextSession;
        } catch (authError) {
          setError(authError.message);
          setStatus("error");
          throw authError;
        }
      },
      async register(payload) {
        setError("");
        setStatus("loading");
        try {
          const nextSession = await authService.register(payload);
          setSession(nextSession);
          setStatus("authenticated");
          return nextSession;
        } catch (authError) {
          setError(authError.message);
          setStatus("error");
          throw authError;
        }
      },
      logout() {
        authService.logout();
        setSession(null);
      }
    }),
    [error, session, status]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuthContext must be used inside AuthProvider");
  return context;
}
