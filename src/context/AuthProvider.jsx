import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AuthContext } from "./authContext";
import * as authApi from "../api/auth";
import { refreshSession, setAccessToken, setSessionExpiredHandler } from "../api/client";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  const startSession = useCallback(({ user: sessionUser, accessToken }) => {
    setAccessToken(accessToken);
    setUser(sessionUser);
    setStatus("authenticated");
  }, []);

  const endSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setStatus("guest");
  }, []);

  // Restore the session from the refresh cookie on load
  useEffect(() => {
    let cancelled = false;
    setSessionExpiredHandler(() => {
      endSession();
      toast.error("Your session has expired. Please sign in again.", { id: "session-expired" });
    });
    refreshSession()
      .then((session) => !cancelled && startSession(session))
      .catch(() => !cancelled && endSession());
    return () => {
      cancelled = true;
    };
  }, [startSession, endSession]);

  const login = useCallback(
    async (credentials) => startSession(await authApi.login(credentials)),
    [startSession]
  );

  const register = useCallback(
    async (details) => startSession(await authApi.register(details)),
    [startSession]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      endSession();
    }
  }, [endSession]);

  const value = useMemo(
    () => ({ user, status, login, register, logout, startSession, setUser }),
    [user, status, login, register, logout, startSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
