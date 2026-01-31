import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class SummaryDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  sermonId: number;

  @ApiProperty()
  summary: string;

  @ApiPropertyOptional()
  startAt: number | null;

  @ApiPropertyOptional()
  endAt: number | null;

  @ApiProperty()
  summaryType: string;
}

export class SummaryResultDto {
  @ApiProperty({ type: [SummaryDto] })
  summaries: SummaryDto[];
}
