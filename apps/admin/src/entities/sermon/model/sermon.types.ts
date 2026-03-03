import type {
  ChunkDto,
  PastorResponseDto,
  SermonListResponseDto,
  SermonResponseDto,
} from "@apps/api/types.gen";

export type PastorInfoDto = Pick<
  PastorResponseDto,
  "id" | "name" | "thumbnail" | "description"
>;

export type SermonWithPastor = SermonResponseDto & {
  pastor?: PastorInfoDto;
};

export type SermonListWithPastorResponse = Omit<
  SermonListResponseDto,
  "items"
> & {
  items: SermonWithPastor[];
};

export type ChunkListItem = Omit<ChunkDto, "distance"> & {
  distance?: number;
};

export type ChunkListResponseDto = {
  chunks: ChunkListItem[];
  total: number;
};

export type AdminCreateSermonInput = {
  title: string;
  description: string;
  youtubeUrl: string;
  pastorId: number;
};
