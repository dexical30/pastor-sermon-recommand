import { PrismaService } from "@/infra/prisma/prisma.service";
import { Injectable } from "@nestjs/common";

interface VectorSearchResult {
  id: number;
  chunkId: number;
  distance: number;
}

@Injectable()
export class ChatRepository {
  constructor(private readonly prisma: PrismaService) {}

  async searchBySermon(
    sermonId: number,
    embeddingStr: string,
    limit: number
  ): Promise<VectorSearchResult[]> {
    return this.prisma.$queryRaw<VectorSearchResult[]>`
      SELECT
        scv.id,
        scv."chunkId",
        scv.embedding <=> ${embeddingStr}::vector AS distance
      FROM sermon_chunk_vector scv
      INNER JOIN sermon_chunk sc ON sc.id = scv."chunkId"
      WHERE sc."sermonId" = ${sermonId}
      ORDER BY distance
      LIMIT ${limit}
    `;
  }

  async searchByPastor(
    pastorId: number,
    embeddingStr: string,
    limit: number
  ): Promise<VectorSearchResult[]> {
    return this.prisma.$queryRaw<VectorSearchResult[]>`
      SELECT
        scv.id,
        scv."chunkId",
        scv.embedding <=> ${embeddingStr}::vector AS distance
      FROM sermon_chunk_vector scv
      INNER JOIN sermon_chunk sc ON sc.id = scv."chunkId"
      INNER JOIN sermon s ON s.id = sc."sermonId"
      WHERE s."pastorId" = ${pastorId}
      ORDER BY distance
      LIMIT ${limit}
    `;
  }

  async findChunksByIds(ids: number[]) {
    return this.prisma.sermonChunk.findMany({
      where: { id: { in: ids } },
      include: { sermon: { select: { id: true, title: true } } },
    });
  }

  async findChunkById(id: number) {
    return this.prisma.sermonChunk.findUnique({
      where: { id },
      include: { sermon: { select: { id: true, title: true } } },
    });
  }

  async findChunks(params: { limit: number; offset: number }) {
    return this.prisma.sermonChunk.findMany({
      take: params.limit,
      skip: params.offset,
      orderBy: { startAt: "asc" },
      include: { sermon: { select: { id: true, title: true } } },
    });
  }

  async countChunks() {
    return this.prisma.sermonChunk.count();
  }

  async findSummaries(sermonId: number) {
    return this.prisma.sermonSummary.findMany({
      where: { sermonId },
    });
  }

  async findSermonSummary(sermonId: number) {
    return this.prisma.sermonSummary.findFirst({
      where: { sermonId, summaryType: "SERMON" },
      orderBy: { startAt: "asc" },
    });
  }
}
