import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class PlaylistSyncRequestDto {
  @ApiProperty({
    description: "YouTube playlist ID to sync",
    example: "PLrAXtmErZgOeiKm4sgNOknGvNjby9efdfg",
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  playlistId: string;
}
