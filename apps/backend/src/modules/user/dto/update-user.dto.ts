import { PartialType, PickType } from "@nestjs/swagger";
import { Prisma } from "@prisma/client";
import { User } from "../entities/user.entity";

export class UpdateUserDto extends PartialType(PickType(User, ["nickname"])) {
  toPrisma(): Prisma.UserUpdateInput {
    return {
      nickname: { set: this.nickname },
    };
  }
}
