import { ID } from "@/shared/decorators/primitives";
import { ApiProperty } from "@nestjs/swagger";

export class JwtUserDto {
  @ID({ description: "The ID of the user", example: 1, required: true })
  id: number;
}

export class JwtResponseDto {
  @ApiProperty({ description: "The access token of the user" })
  accessToken: string;

  @ApiProperty({ description: "The refresh token of the user" })
  refreshToken: string;
}
