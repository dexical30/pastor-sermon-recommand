import {
  PlayListItem,
  YoutubeApiService,
} from "@/infra/youtube-api/youtube-api.service";
import { Inject, Injectable } from "@nestjs/common";
import { YoutubeRepository } from "../../../repository/youtube.repository";
import { PlaylistVideosResponseDto, VideoDetailsResponseDto } from "./dto";

const YOUTUBE_API = "YOUTUBE_API";

@Injectable()
export class AdminYoutubeService {
  constructor(
    @Inject(YOUTUBE_API)
    private readonly youtubeApi: YoutubeApiService,
    private readonly youtubeRepository: YoutubeRepository
  ) {}

  /** DB에 저장된 플레이리스트 영상만 조회. 없으면 빈 목록 반환. */
  async getPlaylistVideos(
    playlistId: string
  ): Promise<PlaylistVideosResponseDto> {
    const existing =
      await this.youtubeRepository.findByYoutubePlaylistId(playlistId);
    if (!existing) {
      return { items: [] };
    }
    return {
      items: existing.videos.map((v) => ({
        videoId: v.youtubeVideoId,
        title: v.title,
        description: v.description ?? "",
        thumbnailUrl: v.thumbnailUrl ?? "",
        publishedAt: v.publishedAt?.toISOString() ?? "",
      })),
    };
  }

  /** YouTube API에서 플레이리스트·영상 조회 후 DB에 저장. */
  async syncPlaylist(playlistId: string): Promise<PlaylistVideosResponseDto> {
    const details = await this.youtubeApi.getPlaylistDetails(playlistId);
    if (!details) {
      throw new Error(`Playlist not found: ${playlistId}`);
    }

    const apiVideos: PlayListItem[] = [];
    for await (const page of this.youtubeApi.getYoutubePlaylistVideos(
      playlistId
    )) {
      apiVideos.push(...page);
    }

    const created = await this.youtubeRepository.createPlaylistWithVideos(
      {
        youtubePlaylistId: playlistId,
        title: details.title,
        description: details.description,
        channelId: details.channelId,
        channelTitle: details.channelTitle,
        thumbnailUrl: details.thumbnailUrl,
        publishedAt: details.publishedAt,
      },
      apiVideos.map((v) => ({
        youtubeVideoId: v.videoId,
        title: v.title,
        description: v.description,
        channelId: null,
        channelTitle: null,
        thumbnailUrl: v.thumbnailUrl,
        publishedAt: v.publishedAt,
      }))
    );

    return {
      items: created.videos.map((v) => ({
        videoId: v.youtubeVideoId,
        title: v.title,
        description: v.description ?? "",
        thumbnailUrl: v.thumbnailUrl ?? "",
        publishedAt: v.publishedAt?.toISOString() ?? "",
      })),
    };
  }

  async getVideoDetails(videoIds: string[]): Promise<VideoDetailsResponseDto> {
    const rawItems = await this.youtubeApi.getYoutubeVideoDetails(videoIds);
    const items = rawItems.map((item) => ({
      videoId: item.id ?? "",
      title: item.snippet?.title ?? "",
      description: item.snippet?.description ?? "",
      thumbnailUrl: item.snippet?.thumbnails?.default?.url ?? "",
      publishedAt: item.snippet?.publishedAt ?? "",
      channelTitle: item.snippet?.channelTitle ?? "",
    }));
    return { items };
  }
}
