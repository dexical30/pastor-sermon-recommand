export type {
  SermonJobListResponseDto,
  SermonJobResponseDto,
} from "@apps/api/types.gen";

export type SermonJobStatus =
  | "WAITING"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED";

export type SermonJobStep =
  | "INIT"
  | "DOWNLOADING"
  | "TRANSCRIBING"
  | "CHUNKING"
  | "EMBEDDING"
  | "SUMMARY";
