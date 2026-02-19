import {
  authControllerMe,
  userControllerFindAll,
  userControllerFindOne,
} from "@packages/api/sdk.gen";
import type { UserResponseDto } from "@packages/api/types.gen";
import { queryOptions } from "@tanstack/react-query";
import queryKeys from "./user.queryKeys";
import type { UsersListQueryParams } from "./user.types";

const userQueries = {
  me: () =>
    queryOptions({
      queryKey: queryKeys.me(),
      queryFn: async () => {
        const { data, error } = await authControllerMe();
        if (error) {
          throw error;
        }
        return data as UserResponseDto | undefined;
      },
    }),
  list: (params?: UsersListQueryParams) =>
    queryOptions({
      queryKey: [...queryKeys.list(), params],
      queryFn: async () => {
        const { data, error } = await userControllerFindAll({
          query: {
            page: params?.page,
            limit: params?.limit,
          },
        });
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
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: queryKeys.detail(id),
      queryFn: async () => {
        const { data, error } = await userControllerFindOne({
          path: { id: Number(id) },
        });
        if (error) {
          throw error;
        }
        return data;
      },
    }),
};

export default userQueries;
