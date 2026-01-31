import { PickType } from "@nestjs/swagger";
import { Pastor } from "../entites/pastor.entity";

export class PastorResponseDto extends PickType(Pastor, [
  "id",
  "name",
  "thumbnail",
  "description",
]) {}
