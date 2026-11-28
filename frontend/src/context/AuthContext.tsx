/**
 * FILE: AuthContext.tsx
 * PURPOSE: Owns the client-side authentication session for the whole React application. It fetches the current user on mount, exposes login, register, logout, and refresh operations that call the auth API, and normalizes the two different user shapes returned by the backend into one User type. It also provides the useAuth hook that guarded routes and pages use to read the session and trigger auth actions.
 * CONTEXT: auth context and provider shared across the application
 */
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
/**
 * normalizeUser
 * Objective: Converts a raw API user into the consistent User shape used throughout the app, accepting either the "id" returned by publicUser helpers or the "_id" returned by Mongoose lean documents.
 * Input: raw — RawUser | null, the user object from /auth/me, login, or register, or null when unauthenticated.
 * Output: User | null; a normalized object with id, name, email, and optional votesCast, or null when raw is null.
 * Data flow: Pure transformation; called by the initial session load, refresh, login, and register inside AuthProvider.
 */
export function normalizeUser(raw: RawUser | null): User | null {
  if (!raw) return null;
  return {
    id: raw.id || raw._id || "",
    name: raw.name,
    email: raw.email,
    votesCast: raw.votesCast
  };
}

/**
 * AuthContextValue
 * Objective: Defines the complete value published by AuthContext to its consumers.
 * Input: fields — user: the signed-in User or null; loading: whether the initial session request is still pending; login and register: async auth calls taking credentials and an optional redirect; logout: async session termination; refresh: async reload of the current user; setUser: direct state setter used after profile updates.
 * Output: TypeScript interface used as the type of AuthContext and as the return type of useAuth.
 * Data flow: Built with useMemo inside AuthProvider from the user/loading state and the stable useCallback auth operations.
 */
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

/**
 * AuthContext
 * Objective: Holds the shared authentication state and operations created by AuthProvider.
 * Input: none at declaration; its value is supplied later by <AuthContext.Provider>.
 * Output: React Context<AuthContextValue | null>, with null outside a provider so misuse can be detected.
 * Data flow: Consumed only through the useAuth hook, which throws when no provider value is present.
 */
const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * AuthProvider
 * Objective: Establishes the authentication state and supplies it, together with all auth actions, to descendant components.
 * Input: { children } — ReactNode, the application subtree that should have access to the session.
 * Output: JSX.Element wrapping children in AuthContext.Provider.
 * Data flow: On mount it calls apiGet<AuthMe>("/auth/me") and stores the normalized user while tracking loading; login/register/logout/refresh call apiPost or apiGet and update the same user state.
 */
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

  /**
   * refresh
   * Objective: Reloads the current session from the backend and updates the stored user.
   * Input: none
   * Output: Promise<User | null>, the freshly normalized user.
   * Data flow: Calls apiGet<AuthMe>("/auth/me"), passes me.user through normalizeUser, and writes the result into the user state.
   */
  const refresh = useCallback(async () => {
    const me = await apiGet<AuthMe>("/auth/me");
    const next = normalizeUser(me.user);
    setUser(next);
    return next;
  }, []);

  /**
   * login
   * Objective: Authenticates an email/password pair and stores the returned user in context.
   * Input: email — string; password — string; redirect — optional string defaulting to "" for the server to use after login.
   * Output: Promise<AuthResult>, the backend response containing outcome, user, and redirectTo.
   * Data flow: Calls apiPost<AuthResult>("/auth/login", { email, password, redirect }) and normalizes result.user into state.
   */
  const login = useCallback(
    async (email: string, password: string, redirect = "") => {
      const result = await apiPost<AuthResult>("/auth/login", { email, password, redirect });
      setUser(normalizeUser(result.user));
      return result;
    },
    []
  );

  /**
   * register
   * Objective: Creates a new account with password confirmation and stores the returned user in context.
   * Input: name, email, password, confirmPassword — strings; redirect — optional string defaulting to "".
   * Output: Promise<AuthResult>, the backend response with outcome, user, and redirectTo.
   * Data flow: Calls apiPost<AuthResult>("/auth/register", {...}) and normalizes result.user into state.
   */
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

  /**
   * logout
   * Objective: Ends the server-side session and clears the user from context.
   * Input: none
   * Output: Promise<void> that resolves when the logout request completes.
   * Data flow: Calls apiPost("/auth/logout") with credentials included, then sets the user state to null.
   */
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

/**
 * useAuth
 * Objective: Gives components access to the authentication context and fails fast when used outside its provider.
 * Input: none
 * Output: AuthContextValue containing user, loading, login, register, logout, refresh, and setUser.
 * Data flow: Reads AuthContext with useContext and throws an Error if no provider supplied a value.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
