import { create } from "zustand";

interface AuthActions {
  /** refresh 성공 시 발급받은 access token을 store에 설정 */
  setAccessToken: (token: string) => void;
  /** 초기 refresh 시도 완료 후 호출 (성공/실패 무관). 이후 isReady === true */
  setReady: () => void;
  logout: () => void;
}

interface AuthState {
  /** access token. 초기에는 null, auth/refresh 성공 시 할당 */
  token: string | null;
  /** 초기 refresh 시도 완료 여부. false면 아직 refresh 미호출 또는 진행 중 */
  isReady: boolean;
  isAuthenticated: boolean;
  actions: AuthActions;
}

export const useAuthStore = create<AuthState>()((set) => ({
  token: null,
  isReady: false,
  isAuthenticated: false,

  actions: {
    setAccessToken: (token) => {
      set({ token, isAuthenticated: true });
    },
    setReady: () => {
      set({ isReady: true });
    },
    logout: () => {
      set({ token: null, isAuthenticated: false });
    },
  },
}));
