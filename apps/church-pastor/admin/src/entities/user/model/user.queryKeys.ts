import type { UsersListQueryParams } from "./user.types";

const queryKeys = {
  root: () => ["users"] as const,
  list: (params?: UsersListQueryParams) =>
    [...queryKeys.root(), params] as const,
  me: () => ["me"] as const,
  detail: (id: string) => [...queryKeys.list(), id] as const,
};

export default queryKeys;
