import { ApiAuth } from "@/infra/swagger/auth-api";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from "@nestjs/common";
import {
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from "@nestjs/swagger";
import {
  QueryUserListRequestDto,
  UpdateUserRequestDto,
  UserListResponseDto,
  UserResponseDto,
} from "./dto";
import { UserService } from "./user.service";

@Controller("user")
@ApiTags("User")
@ApiAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiOkResponse({ type: UserListResponseDto })
  findAll(
    @Query() query: QueryUserListRequestDto
  ): Promise<UserListResponseDto> {
    return this.userService.findAll(query);
  }

  @Get(":id")
  @ApiOkResponse({ type: UserResponseDto })
  @ApiNotFoundResponse({ description: "User not found" })
  findOne(@Param("id", ParseIntPipe) id: number): Promise<UserResponseDto> {
    return this.userService.findOne(id);
  }

  @Patch(":id")
  @ApiOkResponse({ type: UserResponseDto })
  @ApiNotFoundResponse({ description: "User not found" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateUserRequestDto
  ): Promise<UserResponseDto> {
    return this.userService.update(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: "User deleted successfully" })
  @ApiNotFoundResponse({ description: "User not found" })
  remove(@Param("id", ParseIntPipe) id: number): Promise<void> {
    return this.userService.remove(id);
  }
}
