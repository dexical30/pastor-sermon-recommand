import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { SermonJobStatus, SermonJobStep } from "@prisma/client";

export class SermonJobResponseDto {
  @ApiProperty({ description: "Sermon job ID", example: 1 })
  id: number;

  @ApiProperty({ description: "Sermon ID", example: 10 })
  sermonId: number;

  @ApiProperty({ description: "Queue job ID" })
  jobId: string;

  @ApiProperty({ enum: SermonJobStatus })
  status: SermonJobStatus;

  @ApiProperty({ enum: SermonJobStep })
  step: SermonJobStep;

  @ApiPropertyOptional({ description: "Last error message" })
  error?: string | null;

  @ApiPropertyOptional({ description: "Sermon title" })
  sermonTitle?: string;

  @ApiPropertyOptional({ description: "Pastor ID" })
  pastorId?: number;

  @ApiPropertyOptional({ description: "Pastor name" })
  pastorName?: string;

  @ApiPropertyOptional({ description: "YouTube URL" })
  youtubeUrl?: string;

  @ApiProperty({ description: "Created at" })
  createdAt: Date;

  @ApiProperty({ description: "Updated at" })
  updatedAt: Date;
}
