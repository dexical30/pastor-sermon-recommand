import { PickType } from "@nestjs/swagger";
import { Prisma } from "@prisma/client";
import { User } from "../entities/user.entity";

export class CreateUserDto extends PickType(User, ["nickname"]) {
  toPrisma(): Prisma.UserCreateInput {
    return {
      nickname: this.nickname,
    };
  }
}
