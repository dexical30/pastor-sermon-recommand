import { OffsetPaginationMeta } from "@/common/pagination/offset-pagination.dto";
import { ApiProperty } from "@nestjs/swagger";
import { SermonJobResponseDto } from "./sermon-job.response.dto";

export class SermonJobListResponseDto {
  @ApiProperty({ type: [SermonJobResponseDto] })
  items: SermonJobResponseDto[];

  @ApiProperty({ type: OffsetPaginationMeta })
  meta: OffsetPaginationMeta;
}
