import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString, IsUrl } from "class-validator";

export class SermonCreateRequestDto {
  @ApiProperty({ description: "Sermon title", example: "믿음의 여정" })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: "Sermon description",
    example: "히브리서 11장을 중심으로 믿음의 본질을 다룹니다.",
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: "Youtube URL",
    example: "https://www.youtube.com/watch?v=vLLCWA7LbSA",
  })
  @IsString()
  @IsNotEmpty()
  @IsUrl()
  youtubeUrl: string;

  @ApiProperty({ description: "Pastor ID", example: 1 })
  @IsNumber()
  @IsNotEmpty()
  pastorId: number;
}
