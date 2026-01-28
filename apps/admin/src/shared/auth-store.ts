import { create } from "zustand";

interface User {
  id: number;
  username: string;
  nickname: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (username: string, _password: string) => Promise<boolean>;
  logout: () => void;
  updateNickname: (nickname: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: localStorage.getItem("admin-token")
    ? { id: 1, username: "admin", nickname: "관리자" }
    : null,
  token: localStorage.getItem("admin-token"),
  isAuthenticated: !!localStorage.getItem("admin-token"),

  login: async (username: string, _password: string) => {
    // Mock login - always succeeds
    const mockToken = "mock-jwt-token-" + Date.now();
    const mockUser: User = { id: 1, username, nickname: "관리자" };
    localStorage.setItem("admin-token", mockToken);
    set({ user: mockUser, token: mockToken, isAuthenticated: true });
    return true;
  },

  logout: () => {
    localStorage.removeItem("admin-token");
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateNickname: (nickname: string) => {
    set((state) => ({
      user: state.user ? { ...state.user, nickname } : null,
    }));
  },
}));
