import { OffsetPaginationMeta } from "@/shared/pagination/offset-pagination.dto";
import { ApiProperty } from "@nestjs/swagger";

export class SermonTimelineItem {
  @ApiProperty({ description: "시작 시간 (ms)" })
  startAt: number;
  @ApiProperty({ description: "종료 시간 (ms)" })
  endAt: number;
  @ApiProperty({ description: "텍스트" })
  text: string;
}

export class SermonTimelineResponseDto {
  @ApiProperty({ type: [SermonTimelineItem] })
  items: SermonTimelineItem[];

  @ApiProperty({ type: OffsetPaginationMeta })
  meta: OffsetPaginationMeta;
}
