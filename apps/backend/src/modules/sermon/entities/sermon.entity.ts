import { Pastor } from "@/modules/pastor/entites/pastor.entity";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from "class-validator";

export class Sermon {
  @ApiProperty({ description: "설교 ID" })
  @IsInt()
  @IsNotEmpty()
  id: number;

  @ApiProperty({ description: "설교 제목" })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: "설교 설명" })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: "설교 유튜브 URL" })
  @IsString()
  @IsOptional()
  youtubeUrl?: string;

  @ApiProperty({ description: "목사님" })
  @IsObject()
  @IsNotEmpty()
  @Type(() => Pastor)
  pastor: Pastor;
}
