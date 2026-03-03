import { ApiProperty } from "@nestjs/swagger";
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsString,
  MaxLength,
} from "class-validator";

export class VideoDetailsRequestDto {
  @ApiProperty({
    description: "YouTube video IDs (max 50)",
    example: ["dQw4w9WgXcQ", "abc123"],
    type: [String],
    maxItems: 50,
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @MaxLength(20, { each: true })
  videoIds: string[];
}
