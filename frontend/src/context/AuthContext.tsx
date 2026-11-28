import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import { apiGet, apiPost } from "../services/api";
import type { AuthMe, AuthResult, RawUser, User } from "../types";

// /api/auth/me returns a lean document (_id), while login/register return a
// public user (id). Normalizing here keeps the rest of the app consistent.
export function normalizeUser(raw: RawUser | null): User | null {
  if (!raw) return null;
  return {
    id: raw.id || raw._id || "",
    name: raw.name,
    email: raw.email,
    votesCast: raw.votesCast
  };
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, redirect?: string) => Promise<AuthResult>;
  register: (
    name: string,
    email: string,
    password: string,
    confirmPassword: string,
    redirect?: string
  ) => Promise<AuthResult>;
  logout: () => Promise<void>;
  refresh: () => Promise<User | null>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    apiGet<AuthMe>("/auth/me")
      .then((me) => {
        if (active) setUser(normalizeUser(me.user));
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    const me = await apiGet<AuthMe>("/auth/me");
    const next = normalizeUser(me.user);
    setUser(next);
    return next;
  }, []);

  const login = useCallback(
    async (email: string, password: string, redirect = "") => {
      const result = await apiPost<AuthResult>("/auth/login", { email, password, redirect });
      setUser(normalizeUser(result.user));
      return result;
    },
    []
  );

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      confirmPassword: string,
      redirect = ""
    ) => {
      const result = await apiPost<AuthResult>("/auth/register", {
        name,
        email,
        password,
        confirmPassword,
        redirect
      });
      setUser(normalizeUser(result.user));
      return result;
    },
    []
  );

  const logout = useCallback(async () => {
    await apiPost("/auth/logout");
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refresh, setUser }),
    [user, loading, login, register, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
