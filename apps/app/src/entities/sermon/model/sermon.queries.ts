import { queryOptions } from "@tanstack/react-query";
import {
  sermonControllerFindOne,
  sermonControllerGetSummary,
  sermonControllerGetTimeline,
  sermonControllerListByPastorId,
} from "@packages/api";
import sermonQueryKeys from "./sermon.queryKeys";

const sermonQueries = {
  list: (pastorId: number) =>
    queryOptions({
      queryKey: sermonQueryKeys.list(pastorId),
      queryFn: () =>
        sermonControllerListByPastorId({
          path: {
            pastorId,
          },
        }),
    }),
  detail: (sermonId: number) =>
    queryOptions({
      queryKey: sermonQueryKeys.detail(sermonId),
      queryFn: () =>
        sermonControllerFindOne({
          path: {
            id: sermonId,
          },
        }),
    }),
  timeline: (sermonId: number) =>
    queryOptions({
      queryKey: sermonQueryKeys.timeline(sermonId),
      queryFn: () =>
        sermonControllerGetTimeline({
          path: {
            id: sermonId,
          },
        }),
    }),
  summary: (sermonId: number) =>
    queryOptions({
      queryKey: sermonQueryKeys.summary(sermonId),
      queryFn: () =>
        sermonControllerGetSummary({
          path: {
            id: sermonId,
          },
        }),
    }),
};

export default sermonQueries;
