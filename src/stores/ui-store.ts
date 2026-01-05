import { create } from "zustand";

type AuthMode = "signin" | "signup" | "verify";

interface UIState {
  authMode: AuthMode;
  authEmail: string;
  authCode: string;
  authDisplayName: string;
  authIsLoading: boolean;
  authError: string;
  authMessage: string;
  setAuthMode: (mode: AuthMode) => void;
  setAuthEmail: (email: string) => void;
  setAuthCode: (code: string) => void;
  setAuthDisplayName: (name: string) => void;
  setAuthIsLoading: (loading: boolean) => void;
  setAuthError: (error: string) => void;
  setAuthMessage: (message: string) => void;
  resetAuthForm: () => void;
  switchToSignIn: () => void;
  switchToSignUp: () => void;
}

const initialAuthState = {
  authMode: "signin" as AuthMode,
  authEmail: "",
  authCode: "",
  authDisplayName: "",
  authIsLoading: false,
  authError: "",
  authMessage: "",
};

export const useUIStore = create<UIState>((set) => ({
  ...initialAuthState,

  setAuthMode: (mode) => set({ authMode: mode }),
  setAuthEmail: (email) => set({ authEmail: email }),
  setAuthCode: (code) => set({ authCode: code }),
  setAuthDisplayName: (name) => set({ authDisplayName: name }),
  setAuthIsLoading: (loading) => set({ authIsLoading: loading }),
  setAuthError: (error) => set({ authError: error }),
  setAuthMessage: (message) => set({ authMessage: message }),

  resetAuthForm: () => set({
    authEmail: "",
    authCode: "",
    authDisplayName: "",
    authError: "",
    authMessage: "",
  }),

  switchToSignIn: () => set({
    ...initialAuthState,
    authMode: "signin",
  }),

  switchToSignUp: () => set({
    ...initialAuthState,
    authMode: "signup",
  }),
}));