import { useAuthStore } from "@/application/store/auth-store";
import { authControllerLogin } from "@packages/api/sdk.gen";

export const loginIdPW = async (username: string, password: string) => {
  const { data, error } = await authControllerLogin({
    body: {
      username,
      password,
    },
  });

  if (error || !data?.accessToken) {
    throw error;
  }

  useAuthStore.getState().actions.setAccessToken(data.accessToken);

  return data;
};
