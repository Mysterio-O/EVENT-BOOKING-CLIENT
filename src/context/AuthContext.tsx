"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  clearAuthCookies,
  getAuthToken,
  setAuthCookies,
} from "@/lib/cookies";
import type { AuthResponseData, Role, User } from "@/types";

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: Extract<Role, "ATTENDEE" | "ORGANIZER">;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  googleLogin: (idToken: string) => Promise<User>;
  logout: (redirectTo?: string) => void;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  // Start loading=true so hard reloads on protected routes render a skeleton
  // instead of prematurely redirecting while /auth/me hydrates.
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return null;
    }

    try {
      const res = await api.get<User>("/auth/me", { token });
      setUser(res.data);
      setAuthCookies(token, res.data.role);
      return res.data;
    } catch {
      clearAuthCookies();
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => refreshUser());
  }, [refreshUser]);

  const applyAuthSession = useCallback((authData: AuthResponseData): User => {
    setAuthCookies(authData.accessToken, authData.user.role);
    setUser(authData.user);
    return authData.user;
  }, []);

  const login = useCallback(
    async (payload: LoginPayload): Promise<User> => {
      const res = await api.post<AuthResponseData>("/auth/login", payload, {
        skipAuth: true,
      });
      return applyAuthSession(res.data);
    },
    [applyAuthSession]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<User> => {
      const res = await api.post<AuthResponseData>("/auth/register", payload, {
        skipAuth: true,
      });
      return applyAuthSession(res.data);
    },
    [applyAuthSession]
  );

  const googleLogin = useCallback(
    async (idToken: string): Promise<User> => {
      const res = await api.post<AuthResponseData>(
        "/auth/google",
        { idToken },
        { skipAuth: true }
      );
      return applyAuthSession(res.data);
    },
    [applyAuthSession]
  );

  const logout = useCallback(
    (redirectTo = "/") => {
      clearAuthCookies();
      setUser(null);
      router.push(redirectTo);
      router.refresh();
    },
    [router]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      googleLogin,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, register, googleLogin, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
