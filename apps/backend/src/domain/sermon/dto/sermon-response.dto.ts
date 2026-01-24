import { PickType } from "@nestjs/swagger";
import { Sermon } from "../entities/sermon.entity";

export class SermonResponseDto extends PickType(Sermon, [
  "id",
  "title",
  "description",
  "pastor",
]) {}
