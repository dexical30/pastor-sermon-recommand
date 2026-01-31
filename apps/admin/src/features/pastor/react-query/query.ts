import { sermonControllerListByPastorId } from "@api/sdk.gen";
import type { OffsetPaginationMeta, PastorResponseDto } from "@api/types.gen";
import { client } from "@api/client.gen";
import { queryOptions } from "@tanstack/react-query";
import { pastorListKey, pastorListWithCountsKey } from "./keys";

export type PastorListResponseDto = {
  items: PastorResponseDto[];
  meta: OffsetPaginationMeta;
};

export type PastorWithSermonCount = PastorResponseDto & {
  sermonCount: number;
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

export const fetchPastors = async (): Promise<PastorListResponseDto> => {
  const { data, error } = await client.get<PastorListResponseDto>({
    url: "/api/v1/pastor",
    security: [{ scheme: "bearer", type: "http" }],
  });

  if (error) {
    throw error;
  }

  return (data ?? { items: [], meta: emptyMeta }) as PastorListResponseDto;
};

export const pastorListQueryOptions = queryOptions({
  queryKey: pastorListKey,
  queryFn: fetchPastors,
});

export const pastorListWithCountsQueryOptions = queryOptions({
  queryKey: pastorListWithCountsKey,
  queryFn: async () => {
    const list = await fetchPastors();
    const sermonCounts = await Promise.all(
      list.items.map(async (pastor: PastorResponseDto) => {
        const { data, error } = await sermonControllerListByPastorId({
          path: { pastorId: String(pastor.id) },
        });
        if (error) {
          throw error;
        }
        return {
          pastorId: pastor.id,
          count: data?.meta?.total ?? data?.items?.length ?? 0,
        };
      })
    );

    const countsMap = new Map(
      sermonCounts.map((item: { pastorId: number; count: number }) => [
        item.pastorId,
        item.count,
      ])
    );

    return {
      ...list,
      items: list.items.map((pastor: PastorResponseDto) => ({
        ...pastor,
        sermonCount: countsMap.get(pastor.id) ?? 0,
      })),
    };
  },
});
