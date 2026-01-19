import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsNumber, Min, Max } from "class-validator";

export class OffsetPaginationMeta {
  @IsNumber()
  @ApiProperty({
    description: "The total number of items",
    example: 100,
    required: true,
  })
  total: number;

  @IsNumber()
  @ApiProperty({ description: "The current page", example: 1, required: true })
  page: number;

  @IsNumber()
  @ApiProperty({
    description: "The limit per page",
    example: 10,
    required: true,
  })
  limit: number;

  @IsNumber()
  @ApiProperty({
    description: "The total number of pages",
    example: 10,
    required: true,
  })
  totalPages: number;

  @IsNumber()
  @ApiProperty({ description: "The current page", example: 1, required: true })
  currentPage: number;

  @IsNumber()
  @ApiProperty({ description: "The next page", example: 2, required: true })
  nextPage: number | null;

  @IsNumber()
  @ApiProperty({ description: "The previous page", example: 1, required: true })
  previousPage: number | null;

  @IsBoolean()
  @ApiProperty({
    description: "Whether there is a next page",
    example: true,
    required: true,
  })
  hasNextPage: boolean;

  @IsBoolean()
  @ApiProperty({
    description: "Whether there is a previous page",
    example: true,
    required: true,
  })
  hasPreviousPage: boolean;
}

export class OffsetPaginationRequest {
  @IsNumber()
  @Min(1)
  @Max(100)
  @Transform(({ value }) => value || 10)
  @ApiProperty({
    description: "The limit per page",
    example: 10,
    required: true,
  })
  limit: number;

  @IsNumber()
  @Min(1)
  @Transform(({ value }) => value || 1)
  @ApiProperty({ description: "The page", example: 1, required: true })
  page: number;
}
