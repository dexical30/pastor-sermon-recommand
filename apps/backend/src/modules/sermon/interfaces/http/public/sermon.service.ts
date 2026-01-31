import { Injectable } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { SermonRepository } from "../../../repository/sermon.repository";
import {
  SermonNotFoundException,
  PastorNotFoundException,
} from "../../../domain/sermon.exception";
import { ChatService } from "@/modules/chat/application/chat.service";
import {
  SermonResponseDto,
  SermonListResponseDto,
  SermonTimelineResponseDto,
  SermonSummaryResponseDto,
  AskResultDto,
} from "./dto";

@Injectable()
export class SermonService {
  constructor(
    private readonly sermonRepository: SermonRepository,
    private readonly chatService: ChatService
  ) {}

  async findById(id: number): Promise<SermonResponseDto> {
    const sermon = await this.sermonRepository.findById(id);

    if (!sermon) {
      throw new SermonNotFoundException(id);
    }

    const pastor = await this.sermonRepository.findPastorById(sermon.pastorId);

    if (!pastor) {
      throw new PastorNotFoundException(sermon.pastorId);
    }

    return plainToInstance(SermonResponseDto, {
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
    });
  }

  async listByPastorId(
    pastorId: number,
    params: { skip: number; take: number }
  ): Promise<SermonListResponseDto> {
    const [sermons, total] = await Promise.all([
      this.sermonRepository.findByPastorId(pastorId, params),
      this.sermonRepository.countByPastorId(pastorId),
    ]);

    const totalPages = Math.ceil(total / params.take);
    const currentPage = Math.floor(params.skip / params.take) + 1;

    return {
      items: sermons.map((sermon) =>
        plainToInstance(SermonResponseDto, {
          id: sermon.id,
          title: sermon.title,
          description: sermon.description,
          youtubeUrl: sermon.media?.mediaUrl ?? undefined,
        })
      ),
      meta: {
        total,
        page: currentPage,
        limit: params.take,
        totalPages,
        currentPage,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        previousPage: currentPage > 1 ? currentPage - 1 : null,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      },
    };
  }

  async getTimeline(sermonId: number): Promise<SermonTimelineResponseDto> {
    const timeline = await this.sermonRepository.findTimeline(sermonId);

    return {
      items: timeline.map((item) => ({
        startAt: item.startAt,
        endAt: item.endAt,
        text: item.text,
      })),
      meta: {
        total: timeline.length,
        page: 1,
      },
    };
  }

  async getSummary(sermonId: number): Promise<SermonSummaryResponseDto> {
    const summaries = await this.sermonRepository.findSummaries(sermonId);

    return {
      items: summaries.map((summary) => ({
        id: summary.id,
        type: summary.summaryType,
        summary: summary.summary,
      })),
      meta: {
        total: summaries.length,
        page: 1,
      },
    };
  }

  async ask(sermonId: number, question: string): Promise<AskResultDto> {
    return this.chatService.ask({ sermonId, question });
  }
}
