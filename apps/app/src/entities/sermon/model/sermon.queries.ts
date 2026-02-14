import {
  sermonControllerFindOne,
  sermonControllerGetSummary,
  sermonControllerGetTimeline,
  sermonControllerListByPastorId,
} from "@packages/api";
import { queryOptions } from "@tanstack/react-query";
import sermonQueryKeys from "./sermon.queryKeys";

const sermonQueries = {
  list: (pastorId: number) =>
    queryOptions({
      queryKey: sermonQueryKeys.list(pastorId),
      queryFn: async () => {
        const { data } = await sermonControllerListByPastorId({
          path: {
            pastorId,
          },
        });

        return (
          data ?? {
            items: [],
            meta: {
              total: 0,
              page: 1,
              limit: 10,
              totalPages: 1,
              currentPage: 1,
              nextPage: {},
              previousPage: {},
              hasNextPage: false,
              hasPreviousPage: false,
            },
          }
        );
      },
    }),
  detail: (sermonId: number) =>
    queryOptions({
      queryKey: sermonQueryKeys.detail(sermonId),
      queryFn: async () => {
        const { data } = await sermonControllerFindOne({
          path: {
            id: sermonId,
          },
        });
        return data;
      },
    }),
  timeline: (sermonId: number) =>
    queryOptions({
      queryKey: sermonQueryKeys.timeline(sermonId),
      queryFn: async () => {
        const { data } = await sermonControllerGetTimeline({
          path: {
            id: sermonId,
          },
        });
        return data;
      },
    }),
  summary: (sermonId: number) =>
    queryOptions({
      queryKey: sermonQueryKeys.summary(sermonId),
      queryFn: async () => {
        const { data } = await sermonControllerGetSummary({
          path: {
            id: sermonId,
          },
        });
        return data;
      },
    }),
};

export default sermonQueries;
