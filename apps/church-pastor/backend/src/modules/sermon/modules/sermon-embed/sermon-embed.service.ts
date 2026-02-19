import { PrismaService } from "@/infra/prisma/prisma.service";
import { Inject, Injectable } from "@nestjs/common";
import { SermonJobStatus } from "@prisma/client";
import Redis from "ioredis";
import { v4 as uuidv4 } from "uuid";

@Injectable()
export class SermonEmbedService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject("REDIS") private readonly redis: Redis
  ) {}

  async fromYoutubeUrl(sermonId: number, youtubeUrl: string) {
    const jobId = uuidv4();

    await this.redis.rpush(
      "rq:queue:sermon-embed",
      JSON.stringify({
        jobId,
        sermonId,
        youtubeUrl,
      })
    );

    return await this.prisma.sermonJob.create({
      data: {
        sermonId,
        jobId,
        status: SermonJobStatus.WAITING,
      },
    });
  }
}
