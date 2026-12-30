import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { SignupPayload, User } from "../types";
import { authService } from "../services/authService";
import { userService } from "../services/userService";
import { clearToken, decodeToken, getToken, saveToken } from "../utils/token";
import { AuthContext } from "./useAuth";
import type { AuthContextValue } from "./useAuth";

async function fetchCurrentUser(token: string): Promise<User | null> {
  const payload = decodeToken(token);
  if (!payload?.userId) return null;
  try {
    const users = await userService.getAll();
    return users.find((item) => item._id === payload.userId) ?? null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => getToken());
  const [loading, setLoading] = useState<boolean>(() => getToken() !== null);

  const refreshUser = useCallback(async () => {
    const current = getToken();
    if (!current) {
      setUser(null);
      return;
    }
    const found = await fetchCurrentUser(current);
    setUser(found);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const current = getToken();
    if (!current) return;
    fetchCurrentUser(current)
      .then((found) => {
        if (!cancelled) setUser(found);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    const { token: received } = await authService.login({ email: email.trim(), password });
    saveToken(received, remember);
    setToken(received);
    const found = await fetchCurrentUser(received);
    setUser(found);
  }, []);

  const signup = useCallback(async (payload: SignupPayload) => {
    await authService.signup(payload);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((next: User) => {
    setUser(next);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: token !== null,
      loading,
      login,
      signup,
      logout,
      refreshUser,
      updateUser,
    }),
    [user, token, loading, login, signup, logout, refreshUser, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
