import {
  chatControllerGetChunks,
  sermonControllerFindOne,
  sermonControllerGetSummary,
  sermonControllerGetTimeline,
  sermonControllerListByPastorId,
} from "@packages/api/sdk.gen";
import type {
  ChunkDto,
  OffsetPaginationMeta,
  PastorResponseDto,
  SermonListResponseDto,
  SermonResponseDto,
  SermonSummaryResponseDto,
  SermonTimelineResponseDto,
  SummaryMetaDto,
} from "@packages/api/types.gen";
import { queryOptions } from "@tanstack/react-query";
import { fetchPastors } from "@/features/pastor/react-query/query";
import {
  sermonChunksKey,
  sermonDetailKey,
  sermonSummaryKey,
  sermonTimelineKey,
  sermonsListKey,
} from "./keys";

export type PastorInfoDto = Pick<
  PastorResponseDto,
  "id" | "name" | "thumbnail" | "description"
>;

export type SermonWithPastor = SermonResponseDto & {
  pastor?: PastorInfoDto;
};

export type SermonListWithPastorResponse = Omit<SermonListResponseDto, "items"> & {
  items: SermonWithPastor[];
};

export type ChunkListItem = Omit<ChunkDto, "distance"> & {
  distance?: number;
};

export type ChunkListResponseDto = {
  chunks: ChunkListItem[];
  total: number;
};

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

export const sermonsListQueryOptions = (pastorId?: number) =>
  queryOptions({
    queryKey: [...sermonsListKey, pastorId ?? "all"],
    queryFn: async () => {
      if (pastorId) {
        const { data, error } = await sermonControllerListByPastorId({
          path: { pastorId },
        });
        if (error) {
          throw error;
        }
        return (data ?? { items: [], meta: emptyMeta }) as SermonListWithPastorResponse;
      }

      const pastors = await fetchPastors();
      if (!pastors || !('items' in pastors) || pastors.items.length === 0) {
        return { items: [], meta: emptyMeta } as SermonListWithPastorResponse;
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
  });

export const sermonDetailQueryOptions = (id: string) =>
  queryOptions({
    queryKey: [...sermonDetailKey, id],
    queryFn: async () => {
      const { data, error } = await sermonControllerFindOne({
        path: { id: Number(id) },
      });
      if (error) {
        throw error;
      }
      return data as SermonWithPastor | undefined;
    },
  });

export const sermonTimelineQueryOptions = (id: string) =>
  queryOptions({
    queryKey: [...sermonTimelineKey, id],
    queryFn: async () => {
      const { data, error } = await sermonControllerGetTimeline({
        path: { id: Number(id) },
      });
      if (error) {
        throw error;
      }
      return data ?? ({ items: [], meta: emptyMeta } as SermonTimelineResponseDto);
    },
  });

const emptySummaryMeta: SummaryMetaDto = {
  total: 0,
  page: 1,
};

export const sermonSummaryQueryOptions = (id: string) =>
  queryOptions({
    queryKey: [...sermonSummaryKey, id],
    queryFn: async () => {
      const { data, error } = await sermonControllerGetSummary({
        path: { id: Number(id) },
      });
      if (error) {
        throw error;
      }
      return data ?? ({ items: [], meta: emptySummaryMeta } as SermonSummaryResponseDto);
    },
  });

export const sermonChunksQueryOptions = (id: string) =>
  queryOptions({
    queryKey: [...sermonChunksKey, id],
    queryFn: async () => {
      const { data, error } = await chatControllerGetChunks({
        query: { limit: 500, offset: 0 },
      });
      if (error) {
        throw error;
      }
      const payload = (data ?? { chunks: [], total: 0 }) as ChunkListResponseDto;
      return {
        chunks: payload.chunks.filter(
          (chunk) => String(chunk.sermonId) === String(id)
        ),
        total: payload.total,
      };
    },
  });
