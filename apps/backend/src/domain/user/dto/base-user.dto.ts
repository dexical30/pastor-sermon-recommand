import { PickType } from "@nestjs/swagger";
import { User } from "../entities/user.entity";

export class BaseUserDto extends PickType(User, [
  "id",
  "username",
  "nickname",
  "password",
  "createdAt",
  "updatedAt",
]) {}
