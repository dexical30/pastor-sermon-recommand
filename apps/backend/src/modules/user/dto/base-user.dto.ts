import { OffsetPaginationMeta } from "@/shared/pagination/offset-pagination.dto";
import { ApiProperty, PickType } from "@nestjs/swagger";
import { User } from "../entities/user.entity";

export class BaseUserDto extends PickType(User, [
  "id",
  "nickname",
  "role",
  "createdAt",
  "updatedAt",
]) {}

export class UserListResponseDto {
  @ApiProperty({ type: OffsetPaginationMeta })
  meta: OffsetPaginationMeta;

  @ApiProperty({ type: [BaseUserDto] })
  items: BaseUserDto[];
}
