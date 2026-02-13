import { emptyMeta } from "@/shared/pagination/empty-meta";
import { adminSermonJobControllerList } from "@packages/api/sdk.gen";
import { queryOptions } from "@tanstack/react-query";
import queryKeys from "./sermon-job.queryKeys";
import { SermonJobListResponseDto } from "./sermon-job.types";

const sermonJobQueries = {
  list: () =>
    queryOptions({
      queryKey: queryKeys.list(),
      queryFn: async () => {
        const { data } = await adminSermonJobControllerList({
          query: {
            page: 1,
            limit: 10,
          },
        });

        return (
          data ?? ({ items: [], meta: emptyMeta } as SermonJobListResponseDto)
        );
      },
    }),
};

export default sermonJobQueries;
