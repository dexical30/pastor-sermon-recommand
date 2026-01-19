import { PickType } from "@nestjs/swagger";
import { User } from "../entities/user.entity";
import { Prisma } from "@prisma/client";

export class CreateUserDto extends PickType(User, [
  "username",
  "nickname",
  "password",
]) {
  toPrisma(): Prisma.UserCreateInput {
    return {
      username: this.username,
      nickname: this.nickname,
      password: this.password,
    };
  }
}
