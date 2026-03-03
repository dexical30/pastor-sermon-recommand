import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, MinLength } from "class-validator";

export class RegisterRequestDto {
  @ApiProperty({
    description: "The username for registration",
    example: "newuser",
  })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({
    description: "The password for registration",
    example: "password123",
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
