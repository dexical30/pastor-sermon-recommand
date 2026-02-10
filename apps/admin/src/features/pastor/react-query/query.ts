import { client } from "@/api/client";
import type {
  OffsetPaginationMeta,
  PastorResponseDto,
} from "@packages/api/types.gen";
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

export const fetchPastors = async () => {
  const { data, error } = await client.get<PastorListResponseDto>({
    url: "/api/v1/pastor",
    security: [{ scheme: "bearer", type: "http" }],
  });

  if (error) {
    throw error;
  }

  return data ?? { items: [], meta: emptyMeta };
};

export const pastorListQueryOptions = queryOptions({
  queryKey: pastorListKey,
  queryFn: fetchPastors,
});

export const pastorListWithCountsQueryOptions = queryOptions({
  queryKey: pastorListWithCountsKey,
  queryFn: async () => {
    const list = await fetchPastors();

    return {
      ...list,
      items: list.items.map((pastor) => ({
        ...pastor,
        sermonCount: pastor.sermonCount ?? 0,
      })),
    };
  },
});
