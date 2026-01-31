import { ApiAuth } from "@/infra/swagger/auth-api";
import { Controller, Get, Param, ParseIntPipe, Query } from "@nestjs/common";
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import {
  AskResultDto,
  SermonListResponseDto,
  SermonResponseDto,
  SermonSummaryResponseDto,
  SermonTimelineResponseDto,
} from "./dto";
import { SermonService } from "./sermon.service";

@Controller("sermon")
@ApiTags("Sermon")
@ApiAuth()
export class SermonController {
  constructor(private readonly sermonService: SermonService) {}

  @Get("pastor/:pastorId")
  @ApiOkResponse({ type: SermonListResponseDto })
  listByPastorId(
    @Param("pastorId", ParseIntPipe) pastorId: number
  ): Promise<SermonListResponseDto> {
    return this.sermonService.listByPastorId(pastorId, {
      skip: 0,
      take: 100,
    });
  }

  @Get(":id/timeline")
  @ApiOkResponse({ type: SermonTimelineResponseDto })
  getTimeline(
    @Param("id", ParseIntPipe) id: number
  ): Promise<SermonTimelineResponseDto> {
    return this.sermonService.getTimeline(id);
  }

  @Get(":id/summary")
  @ApiOkResponse({ type: SermonSummaryResponseDto })
  getSummary(
    @Param("id", ParseIntPipe) id: number
  ): Promise<SermonSummaryResponseDto> {
    return this.sermonService.getSummary(id);
  }

  @Get(":id/ask")
  @ApiOkResponse({ type: AskResultDto })
  ask(
    @Param("id", ParseIntPipe) id: number,
    @Query("question") question: string
  ): Promise<AskResultDto> {
    return this.sermonService.ask(id, question);
  }

  @Get(":id")
  @ApiOkResponse({ type: SermonResponseDto })
  @ApiNotFoundResponse({ description: "Sermon not found" })
  findOne(@Param("id", ParseIntPipe) id: number): Promise<SermonResponseDto> {
    return this.sermonService.findById(id);
  }
}
