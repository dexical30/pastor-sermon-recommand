import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthActions {
  login: (accessToken: string) => void;
  logout: () => void;
}

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  actions: AuthActions;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      isAuthenticated: false,

      actions: {
        login: async (accessToken: string) => {
          set({ token: accessToken, isAuthenticated: true });
        },
        logout: () => {
          set({ token: null, isAuthenticated: false });
        },
      },
    }),
    {
      name: "user-auth",
      partialize: (state) => ({
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
