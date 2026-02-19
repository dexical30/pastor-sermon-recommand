import { ApiProperty } from "@nestjs/swagger";

export class TimelineItemDto {
  @ApiProperty({ description: "Start time in seconds", example: 0 })
  startAt: number;

  @ApiProperty({ description: "End time in seconds", example: 30 })
  endAt: number;

  @ApiProperty({ description: "Transcript text", example: "Hello everyone..." })
  text: string;
}

export class TimelineMetaDto {
  @ApiProperty({ description: "Total items", example: 100 })
  total: number;

  @ApiProperty({ description: "Current page", example: 1 })
  page: number;
}

export class SermonTimelineResponseDto {
  @ApiProperty({ type: [TimelineItemDto] })
  items: TimelineItemDto[];

  @ApiProperty({ type: TimelineMetaDto })
  meta: TimelineMetaDto;
}
