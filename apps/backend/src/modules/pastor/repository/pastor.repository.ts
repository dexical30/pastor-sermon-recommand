import { PrismaService } from "@/infra/prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";

@Injectable()
export class PastorRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: number) {
    return this.prisma.pastor.findUnique({ where: { id } });
  }

  async findAll(params?: { skip?: number; take?: number }) {
    return this.prisma.pastor.findMany({
      skip: params?.skip,
      take: params?.take,
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: {
            sermons: true,
          },
        },
      },
    });
  }

  async count() {
    return this.prisma.pastor.count();
  }

  async create(data: Prisma.PastorCreateInput) {
    return this.prisma.pastor.create({ data });
  }
}
