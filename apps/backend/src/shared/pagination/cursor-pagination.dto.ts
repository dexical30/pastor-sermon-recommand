import { IsBoolean, IsNumber, IsString, Max, Min } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";

export class CursorPaginationMeta {
  @IsString()
  @ApiProperty({ description: "The cursor", example: "123", required: true })
  cursor: string;

  @IsBoolean()
  @ApiProperty({
    description: "Whether there is a next page",
    example: true,
    required: true,
  })
  hasNextPage: boolean;
}

export class CurserPaginationRequest {
  @IsString()
  @ApiProperty({ description: "The cursor", example: "123", required: true })
  cursor: string;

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
}
