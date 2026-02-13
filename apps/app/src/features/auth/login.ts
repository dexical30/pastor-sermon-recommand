import { authControllerLogin } from "@packages/api/sdk.gen";
import { setAccessToken } from "./storage";

export const loginIdPW = async (username: string, password: string) => {
  const { data, error } = await authControllerLogin({
    body: {
      username,
      password,
    },
  });

  if (error || !data?.accessToken) {
    throw error ?? new Error("로그인에 실패했습니다.");
  }

  await setAccessToken(data.accessToken);

  return data;
};
