import type {
  OffsetPaginationMeta,
  PastorResponseDto,
} from "@packages/api/types.gen";

export type PastorListResponseDto = {
  items: PastorResponseDto[];
  meta: OffsetPaginationMeta;
};

export type PastorWithSermonCount = PastorResponseDto & {
  sermonCount: number;
};

export type AdminCreatePastorInput = {
  name: string;
  thumbnail?: File;
  description: string;
};
