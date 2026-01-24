import { PickType } from "@nestjs/swagger";
import { plainToInstance } from "class-transformer";
import { Sermon } from "../entities/sermon.entity";

export class SermonResponseDto extends PickType(Sermon, [
  "id",
  "title",
  "description",
  "youtubeUrl",
]) {
  static fromPrisma(sermon: SermonResponseDto) {
    return plainToInstance(SermonResponseDto, {
      id: sermon.id,
      title: sermon.title,
      description: sermon.description,
      youtubeUrl: sermon.youtubeUrl,
    });
  }
}
