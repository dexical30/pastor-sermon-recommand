import { ApiProperty } from "@nestjs/swagger";
import { SummaryType } from "@prisma/client";
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString
} from "class-validator";

export class SummaryDto {
  @ApiProperty({ description: "요약 ID" })
  @IsInt()
  @IsNotEmpty()
  @IsNumber()
  id: number;

  @ApiProperty({ description: "설교 ID" })
  @IsInt()
  @IsNotEmpty()
  sermonId: number;

  @ApiProperty({ description: "요약 내용" })
  @IsString()
  @IsNotEmpty()
  summary: string;

  @ApiProperty({ description: "시작 시간 (ms)" })
  @IsInt()
  @IsNotEmpty()
  startAt: number;

  @ApiProperty({ description: "종료 시간 (ms)" })
  @IsInt()
  @IsNotEmpty()
  endAt: number;

  @ApiProperty({ description: "요약 타입" })
  @IsEnum(SummaryType)
  @IsNotEmpty()
  summaryType: SummaryType;
}

export class SummaryResultDto {
  @ApiProperty({ description: "요약 목록", type: [SummaryDto] })
  summaries: SummaryDto[];
}
