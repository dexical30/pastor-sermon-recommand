import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsString, Min } from "class-validator";

export class SearchQueryDto {
  @ApiProperty({ description: "Search query text" })
  @IsString()
  query: string;

  @ApiPropertyOptional({
    description: "Sermon ID to search within",
  })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  sermonId?: number;

  @ApiPropertyOptional({ description: "Maximum number of results", default: 5 })
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  limit?: number;
}

export class ChunkDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  start: number;

  @ApiProperty()
  end: number;

  @ApiProperty()
  text: string;

  @ApiPropertyOptional()
  avgLogprob: number | null;

  @ApiPropertyOptional()
  noSpeechRatio: number | null;

  @ApiPropertyOptional()
  summary: string | null;

  @ApiPropertyOptional()
  topic: string | null;

  @ApiPropertyOptional()
  keywords: string | null;

  @ApiPropertyOptional()
  importance: number | null;

  @ApiProperty()
  distance: number;

  @ApiProperty()
  sermonId: number;

  @ApiPropertyOptional()
  sermonTitle?: string;
}

export class SearchResultDto {
  @ApiProperty({ type: [ChunkDto] })
  chunks: ChunkDto[];

  @ApiProperty()
  query: string;

  @ApiProperty()
  total: number;
}
