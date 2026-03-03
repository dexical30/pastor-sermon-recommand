import { ApiProperty } from "@nestjs/swagger";
import { SummaryType } from "@prisma/client";

export class SummaryItemDto {
  @ApiProperty({ description: "Summary ID", example: 1 })
  id: number;

  @ApiProperty({ description: "Summary type", enum: SummaryType })
  type: SummaryType;

  @ApiProperty({ description: "Summary content" })
  summary: string;
}

export class SummaryMetaDto {
  @ApiProperty({ description: "Total items", example: 5 })
  total: number;

  @ApiProperty({ description: "Current page", example: 1 })
  page: number;
}

export class SermonSummaryResponseDto {
  @ApiProperty({ type: [SummaryItemDto] })
  items: SummaryItemDto[];

  @ApiProperty({ type: SummaryMetaDto })
  meta: SummaryMetaDto;
}
