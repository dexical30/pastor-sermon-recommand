import { ApiProperty } from "@nestjs/swagger";

export class AdminPastorResponseDto {
  @ApiProperty({ description: "Pastor ID", example: 1 })
  id: number;

  @ApiProperty({ description: "Pastor name", example: "John Smith" })
  name: string;

  @ApiProperty({ description: "Pastor thumbnail URL" })
  thumbnail: string;

  @ApiProperty({ description: "Pastor description" })
  description: string;

  @ApiProperty({ description: "Created timestamp" })
  createdAt: Date;

  @ApiProperty({ description: "Updated timestamp" })
  updatedAt: Date;
}
