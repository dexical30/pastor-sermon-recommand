import { OffsetPaginationMeta } from "@packages/api/types.gen";

export const emptyMeta: OffsetPaginationMeta = {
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
