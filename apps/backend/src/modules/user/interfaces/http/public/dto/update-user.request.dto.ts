import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MinLength } from "class-validator";

export class UpdateUserRequestDto {
  @ApiPropertyOptional({
    description: "User nickname",
    example: "new_nickname",
  })
  @IsString()
  @IsOptional()
  @MinLength(2)
  nickname?: string;
}
