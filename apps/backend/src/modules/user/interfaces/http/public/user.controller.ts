import type { CurrentUserPayload } from "@/common/auth/decorator";
import { CurrentUser } from "@/common/auth/decorator";
import { ApiAuth } from "@/infra/swagger/auth-api";
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from "@nestjs/common";
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from "@nestjs/swagger";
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

  @Patch("update")
  @ApiOkResponse({ type: UserResponseDto })
  @ApiNotFoundResponse({ description: "User not found" })
  updateMe(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: UpdateUserRequestDto
  ): Promise<UserResponseDto> {
    return this.userService.update(user.id, dto);
  }

  @Get(":id")
  @ApiOkResponse({ type: UserResponseDto })
  @ApiNotFoundResponse({ description: "User not found" })
  findOne(@Param("id", ParseIntPipe) id: number): Promise<UserResponseDto> {
    return this.userService.findOne(id);
  }
}
