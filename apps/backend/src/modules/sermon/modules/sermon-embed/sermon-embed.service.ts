import { PrismaService } from "@/infra/prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { SermonJobStatus } from "@prisma/client";
import { Queue } from "bullmq";
import { EMBED_JOB_NAME, SermonQueue } from "./sermon.queue";

@Injectable()
export class SermonEmbedService {
  constructor(
    private readonly prisma: PrismaService,
    @SermonQueue() private readonly sermonQueue: Queue
  ) {}

  async fromYoutubeUrl(sermonId: number, youtubeUrl: string) {
    const job = await this.sermonQueue.add(EMBED_JOB_NAME, { youtubeUrl });

    if (!job.id) {
      throw new Error("Job ID is required");
    }

    await this.prisma.sermonJob.create({
      data: {
        sermonId,
        status: SermonJobStatus.WAITING,
        jobId: job.id,
      },
    });
    return { job };
  }
}
