import { PrismaService } from "@/infra/prisma/prisma.service";
import { Injectable } from "@nestjs/common";

export interface CreatePlaylistInput {
  youtubePlaylistId: string;
  title: string;
  description?: string | null;
  channelId?: string | null;
  channelTitle?: string | null;
  thumbnailUrl?: string | null;
  publishedAt?: Date | string | null;
}

export interface CreateVideoInput {
  youtubeVideoId: string;
  title: string;
  description?: string | null;
  channelId?: string | null;
  channelTitle?: string | null;
  thumbnailUrl?: string | null;
  publishedAt?: Date | string | null;
}

@Injectable()
export class YoutubeRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByYoutubePlaylistId(youtubePlaylistId: string) {
    return this.prisma.youtubePlaylist.findUnique({
      where: { youtubePlaylistId, deletedAt: null },
      include: {
        videos: {
          where: { deletedAt: null },
          orderBy: { id: "asc" },
        },
      },
    });
  }

  async createPlaylistWithVideos(
    playlist: CreatePlaylistInput,
    videos: CreateVideoInput[]
  ) {
    const toDate = (v: Date | string | null | undefined): Date | null =>
      v == null ? null : typeof v === "string" ? new Date(v) : v;

    return this.prisma.youtubePlaylist.create({
      data: {
        youtubePlaylistId: playlist.youtubePlaylistId,
        title: playlist.title,
        description: playlist.description ?? null,
        channelId: playlist.channelId ?? null,
        channelTitle: playlist.channelTitle ?? null,
        thumbnailUrl: playlist.thumbnailUrl ?? null,
        publishedAt: toDate(playlist.publishedAt),
        videos: {
          create: videos.map((v) => ({
            youtubeVideoId: v.youtubeVideoId,
            title: v.title,
            description: v.description ?? null,
            channelId: v.channelId ?? null,
            channelTitle: v.channelTitle ?? null,
            thumbnailUrl: v.thumbnailUrl ?? null,
            publishedAt: toDate(v.publishedAt),
          })),
        },
      },
      include: {
        videos: true,
      },
    });
  }
}
