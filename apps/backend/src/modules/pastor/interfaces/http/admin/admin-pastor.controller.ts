import { AdminGuard } from "@/common/auth/guard";
import { ApiAuth } from "@/infra/swagger/auth-api";
import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { ApiCreatedResponse, ApiTags } from "@nestjs/swagger";
import { AdminPastorService } from "./admin-pastor.service";
import { AdminCreatePastorRequestDto, AdminPastorResponseDto } from "./dto";

@Controller("admin/pastor")
@ApiTags("Admin - Pastor")
@ApiAuth()
@UseGuards(AdminGuard)
export class AdminPastorController {
  constructor(private readonly adminPastorService: AdminPastorService) {}

  @Post()
  @ApiCreatedResponse({ type: AdminPastorResponseDto })
  create(
    @Body() dto: AdminCreatePastorRequestDto
  ): Promise<AdminPastorResponseDto> {
    return this.adminPastorService.create(dto);
  }
}
