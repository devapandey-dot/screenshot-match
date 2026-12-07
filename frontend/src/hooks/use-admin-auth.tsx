import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { AdminRole, AdminUser } from "@/types";

export interface AdminSession {
  name: string;
  email: string;
  role: AdminRole;
  initials: string;
}

const ROLE_PROFILES: Record<AdminRole, AdminSession> = {
  admin: {
    name: "Aman Sharma",
    email: "aman@jabalpurbreaking.com",
    role: "admin",
    initials: "AS",
  },
  editor: {
    name: "Priya Tiwari",
    email: "priya@jabalpurbreaking.com",
    role: "editor",
    initials: "PT",
  },
  reporter: {
    name: "Rahul Dubey",
    email: "rahul@jabalpurbreaking.com",
    role: "reporter",
    initials: "RD",
  },
};

const TOKEN_KEY = "jb-admin-token";
const USER_KEY = "jb-admin-user";
const ROLE_KEY = "jb-admin-role";
const AUTH_EVENT = "jb-admin-auth-change";

function readAuthFromStorage() {
  try {
    const savedToken = window.localStorage.getItem(TOKEN_KEY);
    const savedUserRaw = window.localStorage.getItem(USER_KEY);
    const savedRole = window.localStorage.getItem(ROLE_KEY) as AdminRole | null;

    if (savedToken && savedUserRaw) {
      const parsed = JSON.parse(savedUserRaw) as AdminUser;
      return {
        token: savedToken,
        role: parsed.role,
        user: {
          name: parsed.name,
          email: parsed.email,
          role: parsed.role,
          initials: parsed.avatarInitials || parsed.name.slice(0, 2).toUpperCase(),
        },
      };
    }
    if (savedRole && (savedRole === "admin" || savedRole === "editor" || savedRole === "reporter")) {
      return { token: null, role: savedRole, user: null };
    }
  } catch {
    // ignore storage errors
  }
  return { token: null, role: "admin" as AdminRole, user: null };
}

export function useAdminAuth() {
  const [role, setRole] = useState<AdminRole>("admin");
  const [token, setToken] = useState<string | null>(null);
  const [sessionUser, setSessionUser] = useState<AdminSession | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const syncFromStorage = useCallback(() => {
    const state = readAuthFromStorage();
    setToken(state.token);
    setRole(state.role);
    setSessionUser(state.user);
    setAuthReady(true);
  }, []);

  useEffect(() => {
    syncFromStorage();
    window.addEventListener(AUTH_EVENT, syncFromStorage);
    return () => window.removeEventListener(AUTH_EVENT, syncFromStorage);
  }, [syncFromStorage]);

  const loginWithToken = useCallback((user: AdminUser, jwtToken: string) => {
    setToken(jwtToken);
    setRole(user.role);
    setSessionUser({
      name: user.name,
      email: user.email,
      role: user.role,
      initials: user.avatarInitials || user.name.slice(0, 2).toUpperCase(),
    });
    try {
      window.localStorage.setItem(TOKEN_KEY, jwtToken);
      window.localStorage.setItem(USER_KEY, JSON.stringify(user));
      window.localStorage.setItem(ROLE_KEY, user.role);
      window.dispatchEvent(new Event(AUTH_EVENT));
    } catch {
      // ignore
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setSessionUser(null);
    try {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event(AUTH_EVENT));
    } catch {
      // ignore
    }
  }, []);

  const switchRole = useCallback(
    async (nextRole: AdminRole) => {
      const profile = ROLE_PROFILES[nextRole];
      try {
        const res = await api.auth.login({ email: profile.email, role: nextRole });
        loginWithToken(res.user, res.token);
      } catch {
        setRole(nextRole);
        window.localStorage.setItem(ROLE_KEY, nextRole);
      }
    },
    [loginWithToken],
  );

  const user = sessionUser ?? ROLE_PROFILES[role];
  const isAuthenticated = Boolean(token);

  const permissions = {
    canPublish: role === "admin" || role === "editor",
    canDeleteArticles: role === "admin" || role === "editor",
    canManageTaxonomy: role === "admin" || role === "editor",
    canManageLayout: role === "admin" || role === "editor",
    canManageOps: role === "admin",
    canManageUsers: role === "admin",
    canManageSettings: role === "admin",
  };

  return {
    user,
    role,
    token,
    isAuthenticated,
    authReady,
    loginWithToken,
    logout,
    switchRole,
    permissions,
  };
}
