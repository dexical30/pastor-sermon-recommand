import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";

export class AdminUserResponseDto {
  @ApiProperty({ description: "User ID", example: 1 })
  id: number;

  @ApiProperty({ description: "User nickname", example: "john_doe" })
  nickname: string;

  @ApiPropertyOptional({
    description: "Username for login",
    example: "johndoe",
  })
  username?: string;

  @ApiProperty({
    description: "User role",
    enum: UserRole,
    example: UserRole.USER,
  })
  role: UserRole;

  @ApiProperty({ description: "Created timestamp" })
  createdAt: Date;

  @ApiProperty({ description: "Updated timestamp" })
  updatedAt: Date;
}
