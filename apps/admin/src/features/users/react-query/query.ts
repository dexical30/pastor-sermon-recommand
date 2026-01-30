import { useAuthStore } from "@/shared/store/auth-store";
import { authControllerMe } from "@api/sdk.gen";
import { queryOptions } from "@tanstack/react-query";

export const meQueryOptions = queryOptions({
  queryKey: ["me"],
  queryFn: async () => {
    const token = useAuthStore.getState().token;

    if (!token) {
      throw new Error("No token found");
    }

    const { data, error } = await authControllerMe();
    if (error) {
      throw error;
    }
    return data;
  },
});
