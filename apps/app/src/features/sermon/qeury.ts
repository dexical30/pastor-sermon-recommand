import { sermonControllerFindOne, sermonControllerGetSummary, sermonControllerGetTimeline, sermonControllerListByPastorId } from "@packages/api";
import { queryKeys } from "./keys";

export const querySermonListByPastorIdOptions = (pastorId: number) => ({
  queryKey: queryKeys.list(pastorId),
  queryFn: () => sermonControllerListByPastorId({
    path: {
      pastorId: pastorId.toString(),
    },
  }),
});

export const querySermonDetailOptions = (sermonId: number) => ({
  queryKey: queryKeys.detail(sermonId),
  queryFn: () => sermonControllerFindOne({
    path: {
      id: sermonId.toString(),
    },
  }),
});

export const querySermonTimelineOptions = (sermonId: number) => ({
  queryKey: queryKeys.timeline(sermonId),
  queryFn: () => sermonControllerGetTimeline({
    path: {
      id: sermonId.toString(),
    },
  }),
});

export const querySermonSummaryOptions = (sermonId: number) => ({
  queryKey: queryKeys.summary(sermonId),
  queryFn: () => sermonControllerGetSummary({
    path: {
      id: sermonId.toString(),
    },
  }),
});