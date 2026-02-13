import type { Auth } from "@packages/api/client";
import { client } from "@packages/api/client.gen";
import { getAccessToken } from "../features/auth/storage";

const DEFAULT_BASE_URL = "https://churchpastor-api.zenithmaker.com/api/v1";

client.setConfig({
  auth: async (auth: Auth) => {
    if (auth.scheme === "bearer") {
      const accessToken = await getAccessToken();

      if (accessToken) {
        return accessToken;
      }
    }
  },
  baseUrl: process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_BASE_URL,
});

export { client };
