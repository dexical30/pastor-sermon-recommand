import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString } from "class-validator";

export class Pastor {
  @ApiProperty({ description: "목사님 ID" })
  @IsInt()
  @IsNotEmpty()
  id: number;

  @ApiProperty({ description: "목사님 이름" })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: "목사님 썸네일" })
  @IsString()
  thumbnail?: string;

  @ApiProperty({ description: "목사님 설명" })
  @IsString()
  description?: string;
}
