import { authControllerLogin } from "@packages/api/sdk.gen";
import { setAccessToken } from "@shared/auth/storage";

export const loginIdPW = async (username: string, password: string) => {
  const { data } = await authControllerLogin({
    body: {
      username,
      password,
    },
  });

  if (!data?.accessToken) {
    throw new Error("로그인 응답에 accessToken이 없습니다.");
  }

  await setAccessToken(data.accessToken);

  return data;
};
