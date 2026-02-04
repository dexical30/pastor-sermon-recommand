import { client } from "@packages/api/client.gen";
import type { Auth } from "@packages/api/client";
import { useAuthStore } from "@/store/auth-store";
import { config as adminConfig } from "../config";

client.setConfig({
  credentials: "include", // 쿠키(refreshToken) 전송·수신에 필요
  auth: async (auth: Auth) => {
    if (auth.scheme === "bearer") {
      const token = useAuthStore.getState().token;
      if (!token) {
        return;
      }
      return token;
    }
    return;
  },
  baseUrl: adminConfig.apiUrl,
});

export { client };
