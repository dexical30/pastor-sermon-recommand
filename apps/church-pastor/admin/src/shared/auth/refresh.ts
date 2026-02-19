import { useAuthStore } from "@/application/store/auth-store";
import { authControllerRefresh } from "@packages/api/sdk.gen";

export const refresh = async () => {
  const { data, error } = await authControllerRefresh();

  if (error || !data?.accessToken) {
    throw error;
  }

  useAuthStore.getState().actions.setAccessToken(data.accessToken);
  return data;
};

let refreshPromise: Promise<void> | null = null;

/** 앱 진입 시 한 번만 호출. refresh 성공 시 토큰 설정, 실패 시에도 setReady 호출 */
export const refreshOnce = async () => {
  if (refreshPromise) return refreshPromise;
  const store = useAuthStore.getState().actions;
  refreshPromise = (async () => {
    try {
      const data = await refresh();
      if (data?.accessToken) store.setAccessToken(data.accessToken);
    } catch {
      // refresh 실패 시 로그인 페이지로 보내기 위해 setReady만 호출
    } finally {
      store.setReady();
    }
  })();
  return refreshPromise;
};
