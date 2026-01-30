import { useAuthStore } from "@/shared/store/auth-store";
import { authControllerLogin } from "@api/sdk.gen";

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

  useAuthStore.getState().actions.login(data?.accessToken);

  return data;
};
