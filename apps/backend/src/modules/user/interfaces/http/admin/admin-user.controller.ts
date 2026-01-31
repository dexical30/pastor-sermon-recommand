import { AdminGuard, Public } from "@/common/auth/guard";
import { ApiAuth } from "@/infra/swagger/auth-api";
import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from "@nestjs/swagger";
import { AdminUserService } from "./admin-user.service";
import {
  AdminCreateUserRequestDto,
  AdminUpdateUserRequestDto,
  AdminUserResponseDto,
} from "./dto";

@Controller("admin/user")
@ApiTags("Admin - User")
@ApiAuth()
@UseGuards(AdminGuard)
export class AdminUserController {
  constructor(private readonly adminUserService: AdminUserService) {}

  @Post()
  @ApiCreatedResponse({ type: AdminUserResponseDto })
  @ApiConflictResponse({ description: "Username already exists" })
  create(
    @Body() dto: AdminCreateUserRequestDto
  ): Promise<AdminUserResponseDto> {
    return this.adminUserService.create(dto);
  }

  @Patch(":id")
  @ApiOkResponse({ type: AdminUserResponseDto })
  @ApiNotFoundResponse({ description: "User not found" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: AdminUpdateUserRequestDto
  ): Promise<AdminUserResponseDto> {
    return this.adminUserService.update(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: "User deleted successfully" })
  @ApiNotFoundResponse({ description: "User not found" })
  remove(@Param("id", ParseIntPipe) id: number): Promise<void> {
    return this.adminUserService.remove(id);
  }
}

@Controller("user")
@ApiTags("User")
export class CreateAdminController {
  constructor(private readonly adminUserService: AdminUserService) {}

  @Post("create-admin")
  @Public()
  @ApiCreatedResponse({ type: AdminUserResponseDto })
  @ApiConflictResponse({ description: "Username already exists" })
  createAdmin(
    @Body() dto: AdminCreateUserRequestDto
  ): Promise<AdminUserResponseDto> {
    return this.adminUserService.createAdmin(dto.username, dto.password);
  }
}
