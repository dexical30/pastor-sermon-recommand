import { useAuthStore } from "@/store/auth-store";
import { authControllerRefresh } from "@api/sdk.gen";

export const refresh = async () => {
  const { data, error } = await authControllerRefresh();

  if (error || !data?.accessToken) {
    throw error;
  }

  useAuthStore.getState().actions.setAccessToken(data?.accessToken);
  return data;
};

let refreshPromise: Promise<void> | null = null;

export const refreshOnce = async () => {};
