import { PrismaService } from "@/infra/prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";

@Injectable()
export class SermonRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: number) {
    return this.prisma.sermon.findUnique({
      where: { id },
      include: { media: true },
    });
  }

  async findByPastorId(
    pastorId: number,
    params: { skip: number; take: number }
  ) {
    return this.prisma.sermon.findMany({
      where: { pastorId },
      skip: params.skip,
      take: params.take,
      include: { media: true },
    });
  }

  async countByPastorId(pastorId: number) {
    return this.prisma.sermon.count({ where: { pastorId } });
  }

  async findTimeline(sermonId: number) {
    return this.prisma.sermonTimeline.findMany({
      where: { sermonId },
      orderBy: { startAt: "asc" },
    });
  }

  async findSummaries(sermonId: number) {
    return this.prisma.sermonSummary.findMany({
      where: { sermonId },
    });
  }

  async findPastorById(id: number) {
    return this.prisma.pastor.findUnique({ where: { id } });
  }

  async create(data: Prisma.SermonCreateInput) {
    return this.prisma.sermon.create({ data });
  }
}
