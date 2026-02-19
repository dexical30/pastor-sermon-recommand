import { YoutubeApiService } from "@/infra/youtube-api/youtube-api.service";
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
    private readonly sermonEmbedService: SermonEmbedService,
    private readonly youtubeApi: YoutubeApiService
  ) {}

  async createSermonByYoutubeUrl(params: CreateSermonByYoutubeUrlParams) {
    const { videoId } = this.youtubeApi.parseYoutubeUrl(params.youtubeUrl);

    if (!videoId) {
      throw new Error(`Invalid YouTube URL: ${params.youtubeUrl}`);
    }

    const videoDetails = await this.youtubeApi.getYoutubeVideoDetails([
      videoId,
    ]);

    const videoDetail = videoDetails.at(0);
    if (!videoDetail) {
      throw new Error(`Video not found: ${videoId}`);
    }

    const title = videoDetail.snippet?.title ?? params.title;
    const description = videoDetail.snippet?.description ?? params.description;

    const sermon = await this.sermonRepository.create({
      title,
      description,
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
