import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";
import { IsNotEmpty } from "class-validator";

export class LoginDto {
  @ApiProperty({ description: "The username of the user" })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ description: "The password of the user" })
  @IsString()
  @IsNotEmpty()
  password: string;
}
