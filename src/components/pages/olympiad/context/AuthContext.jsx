import React, { createContext, useContext, useEffect, useState } from "react";
import {
  apiRequest,
  getAccessToken,
  setAccessToken,
  setRetryObserver,
} from "../services/apiClient";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [retryState, setRetryState] = useState({ active: false });

  useEffect(() => {
    setRetryObserver(setRetryState);
    if (localStorage.getItem("enmo_has_session") !== "1") {
      setBooting(false);
      return;
    }
    apiRequest("/auth/refresh", { method: "POST", retries: 1 })
      .then((d) => {
        setAccessToken(d.accessToken);
        setUser(d.user);
      })
      .catch(() => {
        localStorage.removeItem("enmo_has_session");
        setUser(null);
      })
      .finally(() => setBooting(false));
  }, []);

  const persistUser = (u, token) => {
    localStorage.setItem("enmo_has_session", "1");
    if (token) setAccessToken(token);
    setUser(u);
  };

  const login = async (identifier, password) => {
    const d = await apiRequest("/auth/login", {
      method: "POST",
      body: { identifier, password },
    });
    persistUser(d.user, d.accessToken);
    return d.user;
  };

  const logout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST", retries: 1 });
    } catch (_) {}
    localStorage.removeItem("enmo_has_session");
    setAccessToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authToken: getAccessToken(),
        getToken: getAccessToken,
        setUser: (u) => (u ? persistUser(u) : setUser(null)),
        booting,
        login,
        logout,
      }}
    >
      {retryState.active && (
        <div
          className="enmo-banner enmo-banner-amber enmo-no-print"
          role="status"
          aria-live="polite"
        >
          High traffic right now—your connection is safe. Retrying in{" "}
          {retryState.waitSec}s (Attempt {retryState.attempt} of{" "}
          {retryState.maxAttempts}).
        </div>
      )}
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
