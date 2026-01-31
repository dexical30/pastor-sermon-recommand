import { OffsetPaginationMeta } from "@/common/pagination/offset-pagination.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class PastorInfoDto {
  @ApiProperty({ description: "Pastor ID", example: 1 })
  id: number;

  @ApiProperty({ description: "Pastor name", example: "John Smith" })
  name: string;

  @ApiPropertyOptional({ description: "Pastor thumbnail URL" })
  thumbnail?: string;

  @ApiPropertyOptional({ description: "Pastor description" })
  description?: string;
}

export class SermonResponseDto {
  @ApiProperty({ description: "Sermon ID", example: 1 })
  id: number;

  @ApiProperty({ description: "Sermon title", example: "Sunday Service" })
  title: string;

  @ApiPropertyOptional({ description: "Sermon description" })
  description?: string;

  @ApiPropertyOptional({ description: "YouTube URL" })
  youtubeUrl?: string;

  @ApiPropertyOptional({
    description: "Pastor information",
    type: PastorInfoDto,
  })
  pastor?: PastorInfoDto;
}

export class SermonListResponseDto {
  @ApiProperty({ type: [SermonResponseDto] })
  items: SermonResponseDto[];

  @ApiProperty({ type: OffsetPaginationMeta })
  meta: OffsetPaginationMeta;
}
