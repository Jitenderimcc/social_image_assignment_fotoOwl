import { create } from "zustand";
import { db } from "@/lib/db";
import type { User } from "@instantdb/react";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  pendingDisplayName: string | null;
  setAuthState: (user: User | null, isLoading: boolean, error: Error | null) => void;
  sendMagicCode: (email: string) => Promise<{ success: boolean; error?: any }>;
  verifyMagicCode: (email: string, code: string) => Promise<{ success: boolean; error?: any }>;
  signOut: () => Promise<void>;
  setPendingDisplayName: (name: string | null) => void;
  updateDisplayName: (userId: string, displayName: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  error: null,
  pendingDisplayName: null,

  setAuthState: (user, isLoading, error) => {
    set({ user, isLoading, error });

    const { pendingDisplayName } = get();
    if (user && pendingDisplayName) {
      get().updateDisplayName(user.id, pendingDisplayName);
    }
  },

  sendMagicCode: async (email: string) => {
    try {
      await db.auth.sendMagicCode({ email });
      return { success: true };
    } catch (error) {
      return { success: false, error };
    }
  },

  verifyMagicCode: async (email: string, code: string) => {
    try {
      await db.auth.signInWithMagicCode({ email, code });
      return { success: true };
    } catch (error) {
      return { success: false, error };
    }
  },

  signOut: async () => {
    try {
      await db.auth.signOut();
      set({ user: null, pendingDisplayName: null });
    } catch (error) {
      console.error("Sign out error:", error);
    }
  },

  setPendingDisplayName: (name: string | null) => {
    set({ pendingDisplayName: name });
  },

  updateDisplayName: async (userId: string, displayName: string) => {
    try {
      await db.transact([
        db.tx.$users[userId].update({ displayName })
      ]);
      set({ pendingDisplayName: null });
    } catch (error) {
      console.error("Failed to update display name:", error);
    }
  },
}));
