import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class AdminCreatePastorRequestDto {
  @ApiProperty({ description: "Pastor name", example: "John Smith" })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: "Pastor thumbnail URL", example: "https://example.com/thumbnail.jpg" })
  @IsString()
  @IsNotEmpty()
  thumbnail: string;

  @ApiProperty({ description: "Pastor description", example: "담임목사" })
  @IsString()
  @IsNotEmpty()
  description: string;
}
