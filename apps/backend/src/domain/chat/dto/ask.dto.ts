import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";

export class AskPastorQueryDto {
  @ApiProperty({
    description: "목사 ID",
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  pastorId: number;

  @ApiProperty({
    description: "질문",
    example: "영국 성공회와 청교도의 관계는 어땠나요?",
  })
  @IsString()
  question: string;

  @ApiPropertyOptional({
    description: "참고할 최대 청크 수",
    default: 5,
    minimum: 1,
    maximum: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  @Type(() => Number)
  limit?: number = 5;
}

export class AskQueryDto {
  @ApiProperty({
    description: "설교 ID",
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  sermonId: number;

  @ApiProperty({
    description: "질문",
    example: "영국 성공회와 청교도의 관계는 어땠나요?",
  })
  @IsString()
  question: string;

  @ApiPropertyOptional({
    description: "참고할 최대 청크 수",
    default: 5,
    minimum: 1,
    maximum: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  @Type(() => Number)
  limit?: number = 5;
}

export class SourceDto {
  @ApiProperty({ description: "청크 ID" })
  id: number;

  @ApiPropertyOptional({ description: "설교 ID" })
  sermonId?: number;

  @ApiPropertyOptional({ description: "설교 제목" })
  sermonTitle?: string;

  @ApiProperty({ description: "시작 시간 (ms)" })
  start: number;

  @ApiProperty({ description: "종료 시간 (ms)" })
  end: number;

  @ApiProperty({ description: "텍스트 내용" })
  text: string;

  @ApiProperty({ description: "유사도 거리" })
  distance: number;
}

export class AskResultDto {
  @ApiProperty({ description: "AI 생성 답변" })
  answer: string;

  @ApiProperty({
    description: "인용된 출처 목록",
    type: [SourceDto],
  })
  sources: SourceDto[];

  @ApiProperty({ description: "원래 질문" })
  question: string;
}
