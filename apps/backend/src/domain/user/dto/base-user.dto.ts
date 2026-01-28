import { PickType } from "@nestjs/swagger";
import { User } from "../entities/user.entity";

export class BaseUserDto extends PickType(User, [
  "id",
  "nickname",
  "role",
  "createdAt",
  "updatedAt",
]) {}
