import { AdminGuard } from "@/common/auth/guard";
import { ApiAuth } from "@/infra/swagger/auth-api";
import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { ApiCreatedResponse, ApiTags } from "@nestjs/swagger";
import { AdminSermonService } from "./admin-sermon.service";
import { SermonCreateRequestDto } from "./dto/sermon-create.request.dto";

@Controller("admin/sermon")
@ApiTags("Admin - Sermon")
@ApiAuth()
@UseGuards(AdminGuard)
export class AdminSermonController {
  constructor(private readonly adminSermonService: AdminSermonService) {}

  @Post("create")
  @ApiCreatedResponse({ description: "Sermon created successfully" })
  async createSermonByYoutubeUrl(
    @Body() dto: SermonCreateRequestDto
  ): Promise<void> {
    await this.adminSermonService.createSermonByYoutubeUrl(dto);
  }
}
