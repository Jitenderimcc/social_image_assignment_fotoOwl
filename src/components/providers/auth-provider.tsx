"use client";

import { useEffect } from "react";
import { db } from "@/lib/db";
import { useAuthStore } from "@/stores";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading, error } = db.useAuth();

  useEffect(() => {
    useAuthStore
      .getState()
      .setAuthState(
        user ?? null,
        isLoading,
        error ? new Error(error.message) : null
      );
  }, [user, isLoading, error]);

  return <>{children}</>;
}
