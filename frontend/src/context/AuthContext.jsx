import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiFetch, getToken, setToken } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      setReady(true);
      return;
    }
    apiFetch("/auth/me")
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setReady(true));
  }, []);

  const saveSession = useCallback((data) => {
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const post = useCallback(
    async (path, body) => {
      const data = await apiFetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return saveSession(data);
    },
    [saveSession],
  );

  const login = useCallback(
    (email, password) => post("/auth/login", { email, password }),
    [post],
  );

  const staffLogin = useCallback(
    (email, password) => post("/auth/staff-login", { email, password }),
    [post],
  );

  const register = useCallback(
    (fields) => post("/auth/register", fields),
    [post],
  );

  const registerStaff = useCallback(
    (fields) => post("/auth/register-staff", fields),
    [post],
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      ready,
      isAdmin: user?.role === "admin",
      isStaff: user?.role === "admin" || user?.role === "department",
      login,
      staffLogin,
      register,
      registerStaff,
      logout,
    }),
    [user, ready, login, staffLogin, register, registerStaff, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
