import { AdminGuard } from "@/common/auth/guard";
import { ApiAuth } from "@/infra/swagger/auth-api";
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { AdminSermonJobService } from "./sermon-job.service";
import {
  SermonJobListQueryDto,
  SermonJobListResponseDto,
  SermonJobResponseDto,
} from "./dto";

@Controller("admin/sermon-job")
@ApiTags("Admin - Sermon Job")
@ApiAuth()
@UseGuards(AdminGuard)
export class AdminSermonJobController {
  constructor(private readonly adminSermonJobService: AdminSermonJobService) {}

  @Get()
  @ApiOkResponse({ type: SermonJobListResponseDto })
  list(@Query() query: SermonJobListQueryDto): Promise<SermonJobListResponseDto> {
    return this.adminSermonJobService.list(query);
  }

  @Post(":id/retry")
  @ApiOkResponse({ type: SermonJobResponseDto })
  retry(
    @Param("id", ParseIntPipe) id: number
  ): Promise<SermonJobResponseDto> {
    return this.adminSermonJobService.retry(id);
  }
}
