import {
  chatControllerGetChunks,
  sermonControllerFindOne,
  sermonControllerGetSummary,
  sermonControllerGetTimeline,
  sermonControllerListByPastorId,
} from "@packages/api/sdk.gen";
import type {
  OffsetPaginationMeta,
  PastorResponseDto,
  SermonListResponseDto,
  SermonSummaryResponseDto,
  SermonTimelineResponseDto,
  SummaryMetaDto,
} from "@packages/api/types.gen";
import { queryOptions } from "@tanstack/react-query";
import { fetchPastors } from "@/entities/pastor";
import queryKeys from "./sermon.queryKeys";
import type {
  ChunkListResponseDto,
  SermonListWithPastorResponse,
  SermonWithPastor,
} from "./sermon.types";

const emptyMeta: OffsetPaginationMeta = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
  currentPage: 1,
  nextPage: {},
  previousPage: {},
  hasNextPage: false,
  hasPreviousPage: false,
};

const emptySummaryMeta: SummaryMetaDto = {
  total: 0,
  page: 1,
};

const combineSermonLists = (lists: SermonListResponseDto[]) => {
  const items = lists.flatMap((list) => list.items);
  return {
    items,
    meta: {
      ...emptyMeta,
      total: items.length,
      limit: items.length || 10,
      totalPages: 1,
      currentPage: 1,
    },
  } satisfies SermonListResponseDto;
};

const sermonQueries = {
  list: (pastorId?: number) =>
    queryOptions({
      queryKey: queryKeys.list(pastorId),
      queryFn: async () => {
        if (pastorId) {
          const { data, error } = await sermonControllerListByPastorId({
            path: { pastorId },
          });
          if (error) {
            throw error;
          }
          return (data ?? {
            items: [],
            meta: emptyMeta,
          }) as SermonListWithPastorResponse;
        }

        const pastors = await fetchPastors();
        if (!pastors || !("items" in pastors) || pastors.items.length === 0) {
          return {
            items: [],
            meta: emptyMeta,
          } as SermonListWithPastorResponse;
        }

        const lists = await Promise.all(
          pastors.items.map(async (pastor: PastorResponseDto) => {
            const { data, error } = await sermonControllerListByPastorId({
              path: { pastorId: pastor.id },
            });
            if (error) {
              throw error;
            }
            return data ?? { items: [], meta: emptyMeta };
          })
        );

        return combineSermonLists(lists) as SermonListWithPastorResponse;
      },
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: queryKeys.detail(id),
      queryFn: async () => {
        const { data, error } = await sermonControllerFindOne({
          path: { id: Number(id) },
        });
        if (error) {
          throw error;
        }
        return data as SermonWithPastor | undefined;
      },
    }),
  timeline: (id: string) =>
    queryOptions({
      queryKey: queryKeys.timeline(id),
      queryFn: async () => {
        const { data, error } = await sermonControllerGetTimeline({
          path: { id: Number(id) },
        });
        if (error) {
          throw error;
        }
        return (
          data ?? ({
            items: [],
            meta: emptyMeta,
          } as SermonTimelineResponseDto)
        );
      },
    }),
  summary: (id: string) =>
    queryOptions({
      queryKey: queryKeys.summary(id),
      queryFn: async () => {
        const { data, error } = await sermonControllerGetSummary({
          path: { id: Number(id) },
        });
        if (error) {
          throw error;
        }
        return (
          data ?? ({
            items: [],
            meta: emptySummaryMeta,
          } as SermonSummaryResponseDto)
        );
      },
    }),
  chunks: (id: string) =>
    queryOptions({
      queryKey: queryKeys.chunks(id),
      queryFn: async () => {
        const { data, error } = await chatControllerGetChunks({
          query: { limit: 500, offset: 0 },
        });
        if (error) {
          throw error;
        }
        const payload = (data ?? {
          chunks: [],
          total: 0,
        }) as ChunkListResponseDto;
        return {
          chunks: payload.chunks.filter(
            (chunk) => String(chunk.sermonId) === String(id)
          ),
          total: payload.total,
        };
      },
    }),
};

export default sermonQueries;
