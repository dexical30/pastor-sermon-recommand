import { authControllerMe } from "@packages/api";
import { getAccessToken } from "./storage";

export const checkUserLogined = async () => {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    return false;
  }

  const { data, error } = await authControllerMe({
    throwOnError: false,
  });

  if (error) {
    return false;
  }

  return !!data;
};
