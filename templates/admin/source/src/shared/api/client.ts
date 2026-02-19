import { useAuthStore } from "@/application/store/auth-store";
import type { Auth } from "@packages/api/client";
import { client } from "@packages/api/client.gen";
import { config as adminConfig } from "@/shared/config";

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
  throwOnError: true,
});

export { client };
