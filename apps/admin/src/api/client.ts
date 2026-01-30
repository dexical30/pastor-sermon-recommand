import { useAuthStore } from "@/shared/store/auth-store";
import type { CreateClientConfig } from "./generated/client.gen";
import type { Auth } from "./generated/core/auth.gen";

export const createClientConfig: CreateClientConfig = (config) => ({
  ...config,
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
});
