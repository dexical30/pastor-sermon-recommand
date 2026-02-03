import { ApiProperty } from "@nestjs/swagger";

export class VideoDetailItemDto {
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

  @ApiProperty({ description: "Channel title" })
  channelTitle: string;
}

export class VideoDetailsResponseDto {
  @ApiProperty({ type: [VideoDetailItemDto], description: "Video details list" })
  items: VideoDetailItemDto[];
}
