import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { setUnauthorizedHandler } from "../api/content.js";

const AuthContext = createContext(null);

/**
 * Keeps the sign-in session in memory only (never in localStorage), so a page refresh signs the
 * user out. This is deliberate: a token kept in memory is harder for other scripts to steal.
 * Real permissions are always checked by the backend; this context only controls what the UI shows.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const clearSession = useCallback(() => {
    setSession(null);
  }, []);

  const startSession = useCallback((nextSession) => {
    setSessionExpired(false);
    setSession(nextSession);
  }, []);

  // If the server answers 401 to a signed-in request, the token is no longer valid.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSession(null);
      setSessionExpired(true);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        accessToken: session?.accessToken || null,
        account: session?.account || null,
        isAdmin: session?.account?.role?.trim().toUpperCase() === "ADMIN",
        sessionExpired,
        setSession: startSession,
        clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);

  if (!auth) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return auth;
}
