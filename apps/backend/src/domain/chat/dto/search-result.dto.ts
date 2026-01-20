import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ChunkDto {
  @ApiProperty({ description: "청크 ID" })
  id: number;

  @ApiProperty({ description: "시작 시간 (ms)" })
  start: number;

  @ApiProperty({ description: "종료 시간 (ms)" })
  end: number;

  @ApiProperty({ description: "텍스트 내용" })
  text: string;

  @ApiPropertyOptional({ description: "평균 로그 확률 (인식 신뢰도)" })
  avgLogprob: number | null;

  @ApiPropertyOptional({ description: "무음 비율" })
  noSpeechRatio: number | null;

  @ApiPropertyOptional({ description: "요약" })
  summary: string | null;

  @ApiPropertyOptional({ description: "주제" })
  topic: string | null;

  @ApiPropertyOptional({ description: "키워드" })
  keywords: string | null;

  @ApiPropertyOptional({ description: "중요도" })
  importance: number | null;

  @ApiProperty({ description: "검색 유사도 거리 (낮을수록 유사)" })
  distance: number;

  @ApiPropertyOptional({ description: "설교 ID" })
  sermonId?: number;

  @ApiPropertyOptional({ description: "설교 제목" })
  sermonTitle?: string;
}

export class SearchResultDto {
  @ApiProperty({
    description: "검색 결과 청크 목록",
    type: [ChunkDto],
  })
  chunks: ChunkDto[];

  @ApiProperty({ description: "검색 쿼리" })
  query: string;

  @ApiProperty({ description: "총 결과 수" })
  total: number;
}
