import { pastorControllerFindAll } from "@packages/api/sdk.gen";
import type { PastorResponseDto } from "@packages/api/types.gen";
import { queryOptions } from "@tanstack/react-query";
import queryKeys from "./pastor.queryKeys";
import type { PastorListResponseDto } from "./pastor.types";

const emptyMeta = {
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

const emptyList: PastorListResponseDto = {
  items: [],
  meta: emptyMeta,
};

export const fetchPastors = async (): Promise<PastorListResponseDto> => {
  const { data, error } = await pastorControllerFindAll();

  if (error) {
    throw error;
  }

  return (data ?? emptyList) as PastorListResponseDto;
};

const pastorQueries = {
  list: () =>
    queryOptions({
      queryKey: queryKeys.list(),
      queryFn: fetchPastors,
    }),
  listWithCounts: () =>
    queryOptions({
      queryKey: queryKeys.listWithCounts(),
      queryFn: async () => {
        const list = await fetchPastors();
        return {
          ...list,
          items: list.items.map((pastor: PastorResponseDto) => ({
            ...pastor,
            sermonCount: (pastor as PastorResponseDto & { sermonCount?: number })
              .sermonCount ?? 0,
          })),
        };
      },
    }),
};

export default pastorQueries;
