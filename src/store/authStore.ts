import { create } from "zustand";
import { persist } from "zustand/middleware";
import { loginApi, getMeApi, type AuthUser } from "@/api/auth";

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      /**
       * Calls POST /auth/login, stores the JWT and user on success.
       * Throws on invalid credentials so the form can display the error.
       */
      login: async (email: string, password: string) => {
        const { token, user } = await loginApi(email, password);
        set({ token, user, isAuthenticated: true });
      },

      logout: () => set({ user: null, token: null, isAuthenticated: false }),

      /**
       * Re-validates the stored token with the server.
       * Logs the user out if the token is expired or invalid.
       */
      refreshUser: async () => {
        try {
          const user = await getMeApi();
          set({ user, isAuthenticated: true });
        } catch {
          get().logout();
        }
      },
    }),
    {
      name: "auth-storage",
      // Version 1 = JWT era. Old sessions (no token field) are auto-cleared.
      version: 1,
    }
  )
);
