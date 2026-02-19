import { ID } from "@/common/decorators/primitives";
import { CudEntity } from "@/common/entity/cud.entity";
import { ApiProperty } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { IsEnum, IsString } from "class-validator";

export class UserEntity extends CudEntity {
  @ID({ description: "The ID of the user", example: 1, required: true })
  id: number;

  @ApiProperty({
    description: "The nickname of the user",
    example: "test",
    required: true,
  })
  @IsString()
  nickname: string;

  @ApiProperty({
    description: "The role of the user",
    example: UserRole.USER,
    required: true,
  })
  @IsEnum(UserRole)
  role: UserRole;
}
