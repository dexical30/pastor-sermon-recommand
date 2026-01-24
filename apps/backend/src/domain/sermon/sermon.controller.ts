import { Controller, Get, Param } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";
import { Public } from "../auth/strategy/jwt.guard";
import { SermonListResponseDto } from "./dto/sermon-list-response.dto";
import { SermonResponseDto } from "./dto/sermon-response.dto";
import { SermonService } from "./sermon.service";

@Controller("sermon")
@Public()
export class SermonController {
  constructor(private readonly sermonService: SermonService) {}

  @Get("pastor/:pastorId")
  @ApiOkResponse({ type: SermonListResponseDto })
  async listByPastorId(
    @Param("pastorId") pastorId: string
    // @Query() query: OffsetPaginationRequest
  ) {
    return await this.sermonService.listByPastorId(+pastorId, {
      skip: 0,
      take: 100,
    });
  }

  @Get(":id")
  @ApiOkResponse({ type: SermonResponseDto })
  async findOne(@Param("id") id: string) {
    return await this.sermonService.findById(+id);
  }
}
