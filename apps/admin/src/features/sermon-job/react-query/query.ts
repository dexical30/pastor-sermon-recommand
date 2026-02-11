import { adminSermonJobControllerList } from "@packages/api/sdk.gen";
import type { OffsetPaginationMeta } from "@packages/api/types.gen";
import { queryOptions } from "@tanstack/react-query";
import { sermonJobsListKey } from "./keys";

export type SermonJobStatus = "WAITING" | "PROCESSING" | "COMPLETED" | "FAILED";
export type SermonJobStep =
  | "INIT"
  | "DOWNLOADING"
  | "TRANSCRIBING"
  | "CHUNKING"
  | "EMBEDDING"
  | "SUMMARY";

export type SermonJobResponseDto = {
  id: number;
  sermonId: number;
  jobId: string;
  status: SermonJobStatus;
  step: SermonJobStep;
  error?: string | null;
  sermonTitle?: string;
  pastorId?: number;
  pastorName?: string;
  youtubeUrl?: string;
  createdAt: string;
  updatedAt: string;
};

export type SermonJobListResponseDto = {
  items: SermonJobResponseDto[];
  meta: OffsetPaginationMeta;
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

export const sermonJobsListQueryOptions = queryOptions({
  queryKey: sermonJobsListKey,
  queryFn: async () => {
    const { data, error } = await adminSermonJobControllerList({
      query: {
        page: 1,
        limit: 10,
      },
    });
    if (error) {
      throw error;
    }
    return (data ?? { items: [], meta: emptyMeta }) as SermonJobListResponseDto;
  },
});
