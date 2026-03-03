import { ApiPropertyOptional } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { IsEnum, IsOptional, IsString, MinLength } from "class-validator";

export class AdminUpdateUserRequestDto {
  @ApiPropertyOptional({
    description: "User nickname",
    example: "Updated Name",
  })
  @IsString()
  @IsOptional()
  @MinLength(2)
  nickname?: string;

  @ApiPropertyOptional({ description: "User role", enum: UserRole })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;
}
