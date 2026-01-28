import { ApiProperty, PickType } from "@nestjs/swagger";
import { Prisma } from "@prisma/client";
import { IsNotEmpty, IsString } from "class-validator";
import { User } from "../entities/user.entity";

export class CreateUserDto extends PickType(User, ["nickname"]) {
  toPrisma(): Prisma.UserCreateInput {
    return {
      nickname: this.nickname,
    };
  }
}

export class CreateLocalUserDto {
  @ApiProperty({ description: "The username of the user" })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ description: "The password of the user" })
  @IsString()
  @IsNotEmpty()
  password: string;

  toPrisma() {
    return {
      username: this.username,
      password: this.password,
    };
  }
}
