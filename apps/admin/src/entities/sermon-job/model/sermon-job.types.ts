export type {
  SermonJobListResponseDto,
  SermonJobResponseDto,
} from "@packages/api/types.gen";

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
