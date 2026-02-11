import { useAuthStore } from "@/store/auth-store";
import {
  authControllerMe,
  userControllerFindAll,
  userControllerFindOne,
} from "@packages/api/sdk.gen";
import type { UserResponseDto } from "@packages/api/types.gen";
import { queryOptions } from "@tanstack/react-query";
import { usersListKey } from "./keys";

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
    return data as UserResponseDto | undefined;
  },
});

export type UsersListQueryParams = {
  page?: number;
  limit?: number;
};

export const usersListQueryOptions = queryOptions({
  queryKey: usersListKey,
  queryFn: async () => {
    const { data, error } = await userControllerFindAll();
    if (error) {
      throw error;
    }
    return (
      data ?? {
        items: [],
        meta: {
          total: 0,
          page: 1,
          limit: 10,
        },
      }
    );
  },
});

export const usersListQueryOptionsWithParams = (
  params?: UsersListQueryParams
) =>
  queryOptions({
    queryKey: [...usersListKey, params],
    queryFn: async () => {
      const { data, error } = await userControllerFindAll({
        query: { page: params?.page, limit: params?.limit },
      });
      if (error) {
        throw error;
      }
      return data ?? [];
    },
  });

export const userDetailQueryOptions = (id: string) =>
  queryOptions({
    queryKey: [...usersListKey, "detail", id],
    queryFn: async () => {
      const { data, error } = await userControllerFindOne({ path: { id: Number(id) } });
      if (error) {
        throw error;
      }
      return data;
    },
  });
