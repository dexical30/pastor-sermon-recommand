import { ApiProperty } from "@nestjs/swagger";

export class LoginResponseDto {
  @ApiProperty({ description: "The access token for authentication" })
  accessToken: string;
}
