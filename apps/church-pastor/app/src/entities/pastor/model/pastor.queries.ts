import { queryOptions } from "@tanstack/react-query";
import { pastorControllerFindOne } from "@packages/api";
import pastorQueryKeys from "./pastor.queryKeys";

const pastorQueries = {
  detail: (pastorId: number) =>
    queryOptions({
      queryKey: pastorQueryKeys.detail(pastorId),
      queryFn: () =>
        pastorControllerFindOne({
          path: {
            id: pastorId,
          },
        }),
    }),
};

export default pastorQueries;
