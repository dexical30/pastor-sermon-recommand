import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsNumber, Max, Min } from "class-validator";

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
  @Transform(({ value }) =>
    value === undefined || value === "" ? 10 : Number(value)
  )
  @IsNumber()
  @Min(1)
  @Max(100)
  @ApiProperty({
    description: "The limit per page",
    example: 10,
    required: false,
    default: 10,
  })
  limit: number = 10;

  @Transform(({ value }) =>
    value === undefined || value === "" ? 1 : Number(value)
  )
  @IsNumber()
  @Min(1)
  @ApiProperty({
    description: "The page",
    example: 1,
    required: false,
    default: 1,
  })
  page: number = 1;
}

export class OffsetPaginationResult<T> {
  meta: OffsetPaginationMeta;
  items: T[];
}
