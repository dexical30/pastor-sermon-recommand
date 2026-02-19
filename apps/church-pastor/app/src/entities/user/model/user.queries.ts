import { authControllerMe } from "@packages/api";
import { queryOptions } from "@tanstack/react-query";
import queryKeys from "./user.queryKeys";

const queries = {
  me: () =>
    queryOptions({
      queryKey: queryKeys.me(),
      queryFn: async () => {
        const { data } = await authControllerMe();
        return data;
      },
    }),
};

export default queries;
