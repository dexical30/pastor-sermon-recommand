import { ApiAuth } from "@/shared/swagger/auth-api";
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
} from "@nestjs/swagger";
import { Public } from "../auth/strategy/jwt.guard";
import { BaseUserDto, UserListResponseDto } from "./dto/base-user.dto";
import { CreateLocalUserDto, CreateUserDto } from "./dto/create-user.dto";
import { QueryUserListDto } from "./dto/query-user-list.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { UserService } from "./user.service";

@Controller("user")
@ApiAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @ApiCreatedResponse({ type: BaseUserDto })
  create(@Body() createUserDto: CreateUserDto) {
    throw new BadRequestException("Not implemented");
  }

  @Get()
  @ApiOkResponse({ type: UserListResponseDto })
  findAll(@Query() query: QueryUserListDto) {
    return this.userService.findAll(query);
  }

  @Post("create-admin")
  @ApiOkResponse({ type: BaseUserDto })
  @Public()
  createAdmin(@Body() createLocalUserDto: CreateLocalUserDto) {
    return this.userService.createAdmin(
      createLocalUserDto.username,
      createLocalUserDto.password
    );
  }

  @Get(":id")
  @ApiOkResponse({ type: BaseUserDto })
  findOne(@Param("id") id: string) {
    return this.userService.findOne(+id);
  }

  @Patch(":id")
  @ApiOkResponse({ type: BaseUserDto })
  update(@Param("id") id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(+id, updateUserDto);
  }

  @Delete(":id")
  @ApiNoContentResponse({ description: "User deleted successfully" })
  remove(@Param("id") id: string) {
    return this.userService.remove(+id);
  }
}
