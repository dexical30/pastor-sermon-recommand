import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNumber, IsOptional, IsString, Min } from "class-validator";
import { Type } from "class-transformer";

export class AskQueryDto {
  @ApiProperty({ description: "Sermon ID to ask about" })
  @IsNumber()
  @Type(() => Number)
  sermonId: number;

  @ApiProperty({ description: "Question to ask" })
  @IsString()
  question: string;

  @ApiPropertyOptional({
    description: "Maximum number of context chunks",
    default: 5,
  })
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  limit?: number;
}

export class AskPastorQueryDto {
  @ApiProperty({ description: "Pastor ID to ask about all sermons" })
  @IsNumber()
  @Type(() => Number)
  pastorId: number;

  @ApiProperty({ description: "Question to ask" })
  @IsString()
  question: string;

  @ApiPropertyOptional({
    description: "Maximum number of context chunks",
    default: 5,
  })
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  limit?: number;
}

export class SourceDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  sermonId: number;

  @ApiPropertyOptional()
  sermonTitle?: string;

  @ApiProperty()
  start: number;

  @ApiProperty()
  end: number;

  @ApiProperty()
  text: string;

  @ApiProperty()
  distance: number;
}

export class AskResultDto {
  @ApiProperty({ description: "AI-generated answer" })
  answer: string;

  @ApiProperty({
    type: [SourceDto],
    description: "Source chunks used for answer",
  })
  sources: SourceDto[];

  @ApiProperty({ description: "Original question" })
  question: string;
}
