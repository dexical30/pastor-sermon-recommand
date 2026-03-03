import { google } from "googleapis";

export interface PlayListItem {
  videoId: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
}

export interface PlaylistDetails {
  title: string;
  description: string | null;
  channelId: string | null;
  channelTitle: string | null;
  thumbnailUrl: string | null;
  publishedAt: string | null;
}

export class YoutubeApiService {
  private readonly youtube: ReturnType<typeof google.youtube>;

  constructor(apiKey: string) {
    this.youtube = google.youtube({
      version: "v3",
      auth: apiKey,
    });
  }

  async getPlaylistDetails(
    playlistId: string
  ): Promise<PlaylistDetails | null> {
    const response = await this.youtube.playlists.list({
      id: [playlistId],
      part: ["snippet"],
    });
    const item = response.data?.items?.[0];
    if (!item?.snippet) return null;
    const s = item.snippet;
    return {
      title: s.title ?? "",
      description: s.description ?? null,
      channelId: s.channelId ?? null,
      channelTitle: s.channelTitle ?? null,
      thumbnailUrl:
        s.thumbnails?.default?.url ?? s.thumbnails?.medium?.url ?? null,
      publishedAt: s.publishedAt ?? null,
    };
  }

  /**
   * 플레이리스트 영상을 페이지 단위로 yield.
   * 외부에서 for await (...) 또는 while + next() 로 페이지를 순차적으로 소비할 수 있음.
   */
  async *getYoutubePlaylistVideos(
    playlistId: string
  ): AsyncGenerator<PlayListItem[]> {
    let pageToken: string | undefined;
    do {
      const response = await this.youtube.playlistItems.list({
        playlistId,
        part: ["snippet"],
        maxResults: 50,
        pageToken,
      });
      const items =
        response.data?.items?.map((item) => ({
          videoId: item.snippet?.resourceId?.videoId ?? "",
          title: item.snippet?.title ?? "",
          description: item.snippet?.description ?? "",
          thumbnailUrl: item.snippet?.thumbnails?.default?.url ?? "",
          publishedAt: item.snippet?.publishedAt ?? "",
        })) ?? [];
      yield items;
      pageToken = response.data?.nextPageToken ?? undefined;
    } while (pageToken);
  }

  async getYoutubeVideoDetails(videoIds: string[]) {
    const response = await this.youtube.videos.list({
      id: videoIds,
      part: ["snippet"],
    });
    return response.data?.items ?? [];
  }

  parseYoutubeUrl(url: string) {
    const videoId = url.split("v=")[1];
    const playlistId = url.split("list=")[1];
    return {
      videoId,
      playlistId,
    };
  }
}
