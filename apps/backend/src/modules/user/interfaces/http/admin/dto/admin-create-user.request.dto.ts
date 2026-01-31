import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from "class-validator";

export class AdminCreateUserRequestDto {
  @ApiProperty({ description: "Username for login", example: "newuser" })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ description: "Password", example: "password123" })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ description: "User nickname", example: "New User" })
  @IsString()
  @IsOptional()
  nickname?: string;

  @ApiPropertyOptional({
    description: "User role",
    enum: UserRole,
    default: UserRole.USER,
  })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;
}
