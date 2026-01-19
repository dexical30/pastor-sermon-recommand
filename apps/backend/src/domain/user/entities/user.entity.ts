import { ID } from "@/shared/decorators/primitives";
import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";
import { CudEntity } from "@/shared/entity/cud.entity";
import { Exclude } from "class-transformer";

export class User extends CudEntity {
  @ID({ description: "The ID of the user", example: 1, required: true })
  id: number;

  @ApiProperty({
    description: "The username of the user",
    example: "test",
    required: true,
  })
  @IsString()
  username: string;

  @ApiProperty({
    description: "The nickname of the user",
    example: "test",
    required: true,
  })
  @IsString()
  nickname: string;

  @ApiProperty({
    description: "The password of the user",
    example: "password1!",
    required: true,
  })
  @IsString()
  @Exclude({ toPlainOnly: true })
  password: string;
}
