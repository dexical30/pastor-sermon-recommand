import { RedisModule } from "@/infra/redis/redis.module";
import { Module } from "@nestjs/common";
import { SermonRepository } from "../../repository";
import { SermonEmbedService } from "./sermon-embed.service";

@Module({
  imports: [RedisModule],
  providers: [SermonEmbedService, SermonRepository],
  exports: [SermonEmbedService],
})
export class SermonEmbedModule {}
