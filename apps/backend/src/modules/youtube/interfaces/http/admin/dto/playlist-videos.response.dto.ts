import { ApiProperty } from "@nestjs/swagger";

export class PlaylistVideoItemDto {
  @ApiProperty({ description: "YouTube video ID", example: "dQw4w9WgXcQ" })
  videoId: string;

  @ApiProperty({ description: "Video title" })
  title: string;

  @ApiProperty({ description: "Video description" })
  description: string;

  @ApiProperty({ description: "Thumbnail URL" })
  thumbnailUrl: string;

  @ApiProperty({ description: "Published at (ISO 8601)", example: "2024-01-01T00:00:00Z" })
  publishedAt: string;
}

export class PlaylistVideosResponseDto {
  @ApiProperty({ type: [PlaylistVideoItemDto], description: "Playlist video list" })
  items: PlaylistVideoItemDto[];
}
