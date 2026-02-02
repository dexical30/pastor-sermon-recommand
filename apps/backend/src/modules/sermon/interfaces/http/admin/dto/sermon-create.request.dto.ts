import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";

export class SermonCreateRequestDto {
  @ApiProperty({
    description: "Youtube URL",
    example: "https://www.youtube.com/watch?v=vLLCWA7LbSA",
  })
  @IsString()
  @IsNotEmpty()
  youtubeUrl: string;

  @ApiProperty({ description: "Pastor ID", example: 1 })
  @IsNumber()
  @IsNotEmpty()
  pastorId: number;
}
