import { OffsetPaginationMeta } from "@/shared/pagination/offset-pagination.dto";
import { ApiProperty } from "@nestjs/swagger";
import { SermonResponseDto } from "./sermon-response.dto";

export class SermonListResponseDto {
  @ApiProperty({ type: [SermonResponseDto] })
  items: SermonResponseDto[];

  @ApiProperty({ type: OffsetPaginationMeta })
  meta: OffsetPaginationMeta;
}
