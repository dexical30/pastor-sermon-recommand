import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from "@nestjs/common";
import { UserService } from "./user.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
} from "@nestjs/swagger";
import { BaseUserDto } from "./dto/base-user.dto";
import { ApiAuth } from "@/shared/swagger/auth-api";

@Controller("user")
@ApiAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @ApiCreatedResponse({ type: BaseUserDto })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @ApiOkResponse({ type: [BaseUserDto] })
  findAll() {
    return this.userService.findAll();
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
