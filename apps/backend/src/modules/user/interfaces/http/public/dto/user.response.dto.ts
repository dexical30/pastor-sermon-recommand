import { OffsetPaginationMeta } from "@/common/pagination/offset-pagination.dto";
import { ApiProperty } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";

export class UserResponseDto {
  @ApiProperty({ description: "User ID", example: 1 })
  id: number;

  @ApiProperty({ description: "User nickname", example: "john_doe" })
  nickname: string;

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

export class UserListResponseDto {
  @ApiProperty({ type: OffsetPaginationMeta })
  meta: OffsetPaginationMeta;

  @ApiProperty({ type: [UserResponseDto] })
  items: UserResponseDto[];
}
