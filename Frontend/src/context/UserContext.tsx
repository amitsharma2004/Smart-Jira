import { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { ReactNode } from "react";

const API = "http://localhost:3000/api/v1";

// ── Types ────────────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  github_username?: string;
  role: string;
  created_at: string;
}

interface UserContextValue {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  register: (data: RegisterPayload) => Promise<void>;
  login: (data: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  github_username?: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

// ── Context ──────────────────────────────────────────────────────────────────

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true); // true on mount while checking session
  const [error, setError] = useState<string | null>(null);

  // Restore session on page load/refresh
  useEffect(() => {
    fetch(`${API}/users/me`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data?.user) setUser(data.user); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const register = useCallback(async (data: RegisterPayload) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Registration failed");
      setUser(json.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (data: LoginPayload) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Login failed");
      setUser(json.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await fetch(`${API}/users/logout`, {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <UserContext.Provider value={{ user, loading, error, register, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside <UserProvider>");
  return ctx;
}
