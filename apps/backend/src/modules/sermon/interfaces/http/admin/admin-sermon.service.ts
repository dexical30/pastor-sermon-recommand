import { SermonRepository } from "@/modules/sermon/repository/sermon.repository";
import { Injectable } from "@nestjs/common";
import { MediaType } from "@prisma/client";
import { SermonEmbedService } from "../../../modules/sermon-embed/sermon-embed.service";

interface CreateSermonByYoutubeUrlParams {
  title: string;
  description: string;
  youtubeUrl: string;
  pastorId: number;
}

@Injectable()
export class AdminSermonService {
  constructor(
    private readonly sermonRepository: SermonRepository,
    private readonly sermonEmbedService: SermonEmbedService
  ) {}

  async createSermonByYoutubeUrl(params: CreateSermonByYoutubeUrlParams) {
    const sermon = await this.sermonRepository.create({
      title: params.title,
      description: params.description,
      pastor: {
        connect: {
          id: params.pastorId,
        },
      },
      media: {
        create: {
          mediaType: MediaType.YOUTUBE,
          mediaUrl: params.youtubeUrl,
        },
      },
    });

    await this.sermonEmbedService.fromYoutubeUrl(sermon.id, params.youtubeUrl);

    return sermon;
  }
}
