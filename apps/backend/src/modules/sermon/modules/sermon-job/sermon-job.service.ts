import {
  OffsetPaginationMeta,
  OffsetPaginationResult,
} from "@/common/pagination/offset-pagination.dto";
import { PrismaService } from "@/infra/prisma/prisma.service";
import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { SermonJobStatus, SermonJobStep } from "@prisma/client";
import Redis from "ioredis";
import { v4 as uuidv4 } from "uuid";
import {
  SermonJobListQueryDto,
  SermonJobListResponseDto,
  SermonJobResponseDto,
} from "./dto";

@Injectable()
export class AdminSermonJobService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject("REDIS") private readonly redis: Redis
  ) {}

  async list(query: SermonJobListQueryDto): Promise<SermonJobListResponseDto> {
    const skip = (query.page - 1) * query.limit;
    const take = query.limit;

    const [jobs, total] = await Promise.all([
      this.prisma.sermonJob.findMany({
        skip,
        take,
        orderBy: { updatedAt: "desc" },
        include: {
          sermon: {
            include: {
              pastor: true,
              media: true,
            },
          },
        },
      }),
      this.prisma.sermonJob.count(),
    ]);

    const totalPages = Math.ceil(total / query.limit) || 1;
    const meta = plainToInstance(OffsetPaginationMeta, {
      total,
      page: query.page,
      limit: query.limit,
      totalPages,
      currentPage: query.page,
      nextPage: query.page < totalPages ? query.page + 1 : null,
      previousPage: query.page > 1 ? query.page - 1 : null,
      hasNextPage: query.page < totalPages,
      hasPreviousPage: query.page > 1,
    });

    return plainToInstance(OffsetPaginationResult, {
      items: jobs.map((job) => this.toResponseDto(job)),
      meta,
    }) as SermonJobListResponseDto;
  }

  async retry(id: number): Promise<SermonJobResponseDto> {
    const job = await this.prisma.sermonJob.findUnique({
      where: { id },
      include: {
        sermon: {
          include: {
            media: true,
            pastor: true,
          },
        },
      },
    });

    if (!job) {
      throw new NotFoundException("Sermon job not found");
    }

    if (job.status !== SermonJobStatus.FAILED) {
      throw new BadRequestException("Only failed jobs can be retried.");
    }

    const youtubeUrl = job.sermon?.media?.mediaUrl;
    if (!youtubeUrl) {
      throw new BadRequestException("Sermon media URL not found.");
    }

    const newJobId = uuidv4();

    const updatedJob = await this.prisma.$transaction(async (tx) => {
      await tx.sermonSummary.deleteMany({ where: { sermonId: job.sermonId } });
      await tx.sermonTimeline.deleteMany({ where: { sermonId: job.sermonId } });
      await tx.sermonChunk.deleteMany({ where: { sermonId: job.sermonId } });

      return tx.sermonJob.update({
        where: { id: job.id },
        data: {
          jobId: newJobId,
          status: SermonJobStatus.WAITING,
          step: SermonJobStep.INIT,
          error: null,
        },
        include: {
          sermon: {
            include: {
              media: true,
              pastor: true,
            },
          },
        },
      });
    });

    await this.redis.rpush(
      "rq:queue:sermon-embed",
      JSON.stringify({
        jobId: newJobId,
        sermonId: job.sermonId,
        youtubeUrl,
      })
    );

    return this.toResponseDto(updatedJob);
  }

  private toResponseDto(job: any): SermonJobResponseDto {
    return plainToInstance(SermonJobResponseDto, {
      id: job.id,
      sermonId: job.sermonId,
      jobId: job.jobId,
      status: job.status,
      step: job.step,
      error: job.error,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      sermonTitle: job.sermon?.title,
      pastorId: job.sermon?.pastor?.id ?? job.sermon?.pastorId,
      pastorName: job.sermon?.pastor?.name,
      youtubeUrl: job.sermon?.media?.mediaUrl,
    });
  }
}
