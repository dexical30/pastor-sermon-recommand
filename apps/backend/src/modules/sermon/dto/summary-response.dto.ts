import { SummaryDto } from "@/modules/chat/dto/summary.dto";
import { ApiProperty } from "@nestjs/swagger";
import { SermonSummary, SummaryType } from "@prisma/client";
import { IsEnum, IsNotEmpty } from "class-validator";

export class SummaryItemDto {
  @ApiProperty({ description: "요약 ID" })
  id: number;

  @ApiProperty({ description: "요약 내용" })
  summary: string;

  @ApiProperty({ description: "요약 타입" })
  @IsEnum(SummaryType)
  @IsNotEmpty()
  summaryType: SummaryType;

  static fromPrisma(summary: SermonSummary): SummaryItemDto {
    return {
      id: summary.id,
      summary: summary.summary,
      summaryType: summary.summaryType,
    };
  }
}

export class SermonSummaryResponseDto {
  @ApiProperty({ description: "요약 목록", type: [SummaryDto] })
  items: SummaryItemDto[];
}
