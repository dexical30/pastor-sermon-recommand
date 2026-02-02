import { Module } from "@nestjs/common";
import { SermonEmbedService } from "./sermon-embed.service";
import { registerQueue } from "./sermon.queue";

@Module({
  imports: [registerQueue()],
  exports: [SermonEmbedService],
})
export class SermonEmbedModule {}
