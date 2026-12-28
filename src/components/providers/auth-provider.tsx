"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  role: UserRole;
  isConfigured: boolean;
  isLoading: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  role: "guest",
  isConfigured: false,
  isLoading: true,
  signOut: async () => {},
  refreshSession: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>("guest");
  const [isLoading, setIsLoading] = useState(configured);

  const loadRole = useCallback(async (uid: string) => {
    const supabase = createClient();
    if (!supabase) return "user" as UserRole;
    try {
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", uid);
      if (data?.some((r) => r.role === "admin")) return "admin" as UserRole;
      return "user" as UserRole;
    } catch {
      return "user" as UserRole;
    }
  }, []);

  const refreshSession = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setUser(null);
      setRole("guest");
      setIsLoading(false);
      return;
    }
    try {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUser(data.user);
        setRole(await loadRole(data.user.id));
      } else {
        setUser(null);
        setRole("guest");
      }
    } finally {
      setIsLoading(false);
    }
  }, [loadRole]);

  useEffect(() => {
    if (!configured) {
      setIsLoading(false);
      return;
    }
    const supabase = createClient();
    if (!supabase) return;

    refreshSession();

    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          setUser(session.user);
          setRole(await loadRole(session.user.id));
        } else {
          setUser(null);
          setRole("guest");
        }
        setIsLoading(false);
      }
    );

    return () => {
      subscription.subscription.unsubscribe();
    };
  }, [configured, loadRole, refreshSession]);

  const signOut = useCallback(async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setRole("guest");
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isConfigured: configured,
        isLoading,
        signOut,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
