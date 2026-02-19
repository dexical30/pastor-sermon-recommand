import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class AdminCreatePastorRequestDto {
  @ApiProperty({ description: "Pastor name", example: "John Smith" })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: "Pastor thumbnail image (300x300)",
    type: "string",
    format: "binary",
  })
  thumbnail?: unknown;

  @ApiProperty({ description: "Pastor description", example: "담임목사" })
  @IsString()
  @IsNotEmpty()
  description: string;
}
