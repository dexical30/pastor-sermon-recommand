import { ApiAuth } from "@/shared/swagger/auth-api";
import { Controller, Get, Param, Query } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";
import { AskResultDto } from "./dto/ask.dto";
import { SermonListResponseDto } from "./dto/sermon-list-response.dto";
import { SermonResponseDto } from "./dto/sermon-response.dto";
import { SermonTimelineResponseDto } from "./dto/sermon-timeline-response.dto";
import { SermonSummaryResponseDto } from "./dto/summary-response.dto";
import { SermonService } from "./sermon.service";

@Controller("sermon")
@ApiAuth()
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

  @Get(":id/timeline")
  @ApiOkResponse({ type: SermonTimelineResponseDto })
  async getTimeline(@Param("id") id: string) {
    return await this.sermonService.getTimeline(+id);
  }

  @Get(":id/summary")
  @ApiOkResponse({ type: SermonSummaryResponseDto })
  async getSummary(@Param("id") id: string) {
    return await this.sermonService.getSummary(+id);
  }

  @Get(":id/ask")
  @ApiOkResponse({ type: AskResultDto })
  async ask(@Param("id") id: string, @Query("question") question: string) {
    return await this.sermonService.ask(+id, question);
  }

  @Get(":id")
  @ApiOkResponse({ type: SermonResponseDto })
  async findOne(@Param("id") id: string) {
    return await this.sermonService.findById(+id);
  }
}
