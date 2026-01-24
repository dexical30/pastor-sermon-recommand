import { PrismaService } from "@/shared/prisma/prisma.service";
import { validatePlainToInstance } from "@/shared/utils/validate-plain-to-instance";
import { Injectable, NotFoundException } from "@nestjs/common";
import { ChatService } from "../chat";
import { SermonResponseDto } from "./dto/sermon-response.dto";
import { SummaryItemDto } from "./dto/summary-response.dto";

@Injectable()
export class SermonService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chatService: ChatService
  ) {}

  async findById(id: number) {
    const sermon = await this.prisma.sermon.findUnique({ 
      where: { id },
      include: {
        media: true,
      },
    });
    if (!sermon) {
      throw new NotFoundException("Sermon not found");
    }

    const pastor = await this.prisma.pastor.findUnique({
      where: { id: sermon.pastorId },
    });
    if (!pastor) {
      throw new NotFoundException("Pastor not found");
    }

    return await validatePlainToInstance(
      {
        id: sermon.id,
        title: sermon.title,
        description: sermon.description,
        youtubeUrl: sermon.media?.mediaUrl ?? undefined,
        pastor: {
          id: pastor.id,
          name: pastor.name,
          thumbnail: pastor.thunbnail,
          description: pastor.description,
        },
      },
      SermonResponseDto
    );
  }

  async listByPastorId(
    pastorId: number,
    { skip, take }: { skip: number; take: number }
  ) {
    const sermons = await this.prisma.sermon.findMany({
      where: { pastorId },
      skip,
      take,
      include: {
        media: true,
      },
    });
    return {
      items: sermons.map((sermon) =>
        SermonResponseDto.fromPrisma({
          ...sermon,
          youtubeUrl: sermon.media?.mediaUrl ?? undefined,
        })
      ),
      meta: {
        total: sermons.length,
        page: 1,
        limit: take,
        totalPages: Math.ceil(sermons.length / take),
        currentPage: 1,
        nextPage: null,
        previousPage: null,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };
  }

  async getTimeline(sermonId: number) {
    const timeline = await this.prisma.sermonTimeline.findMany({
      where: { sermonId },
    });
    return {
      items: timeline.map((timeline) => ({
        startAt: timeline.startAt,
        endAt: timeline.endAt,
        text: timeline.text,
      })),
      meta: {
        total: timeline.length,
        page: 1,
      },
    };
  }

  async ask(sermonId: number, question: string) {
    return await this.chatService.ask({
      sermonId,
      question,
    });
  }

  async getSummary(sermonId: number) {
    const summaries = await this.prisma.sermonSummary.findMany({
      where: { sermonId },
    });
    return {
      items: summaries.map((summary) => SummaryItemDto.fromPrisma(summary)),
      meta: {
        total: summaries.length,
        page: 1,
      },
    };
  }
}
