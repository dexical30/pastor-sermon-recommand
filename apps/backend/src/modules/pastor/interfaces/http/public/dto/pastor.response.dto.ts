import { OffsetPaginationMeta } from "@/common/pagination/offset-pagination.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class PastorResponseDto {
  @ApiProperty({ description: "Pastor ID", example: 1 })
  id: number;

  @ApiProperty({ description: "Pastor name", example: "John Smith" })
  name: string;

  @ApiPropertyOptional({ description: "Pastor thumbnail URL" })
  thumbnail?: string;

  @ApiPropertyOptional({ description: "Pastor description" })
  description?: string;

  @ApiProperty({ description: "Sermon count", example: 3 })
  sermonCount: number;
}

export class PastorListResponseDto {
  @ApiProperty({ type: [PastorResponseDto] })
  items: PastorResponseDto[];

  @ApiProperty({ type: OffsetPaginationMeta })
  meta: OffsetPaginationMeta;
}
