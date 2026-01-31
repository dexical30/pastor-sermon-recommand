import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class SearchQueryDto {
  @ApiPropertyOptional({
    description: "설교 ID",
    example: 1,
  })
  @IsOptional()
  @IsInt()
  sermonId?: number;

  @ApiProperty({
    description: "검색할 질문 프롬프트",
    example: "예수님의 사랑에 대해 알려주세요",
  })
  @IsString()
  query: string;

  @ApiPropertyOptional({
    description: "반환할 최대 결과 수",
    default: 5,
    minimum: 1,
    maximum: 20,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  @Type(() => Number)
  limit?: number = 5;
}
