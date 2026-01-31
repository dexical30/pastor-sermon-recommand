import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Public } from "@/common/auth/guard";
import { ChatService } from "../../../application/chat.service";
import {
  SearchQueryDto,
  SearchResultDto,
  ChunkDto,
  AskQueryDto,
  AskPastorQueryDto,
  AskResultDto,
  SummaryResultDto,
} from "./dto";

@ApiTags("Chat")
@Controller("chat")
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post("search")
  @Public()
  @ApiOkResponse({ type: SearchResultDto })
  @ApiOperation({ summary: "설교 내용 시맨틱 검색" })
  search(@Body() searchQuery: SearchQueryDto): Promise<SearchResultDto> {
    return this.chatService.search(searchQuery);
  }

  @Post("ask")
  @Public()
  @ApiOkResponse({ type: AskResultDto })
  @ApiOperation({ summary: "설교 내용 기반 AI 답변 생성 (RAG)" })
  ask(@Body() askQuery: AskQueryDto): Promise<AskResultDto> {
    return this.chatService.ask(askQuery);
  }

  @Post("ask-pastor")
  @Public()
  @ApiOkResponse({ type: AskResultDto })
  @ApiOperation({ summary: "목사님 전체 설교 내용 기반 AI 답변 생성 (RAG)" })
  askPastor(@Body() askQuery: AskPastorQueryDto): Promise<AskResultDto> {
    return this.chatService.askPastor(askQuery);
  }

  @Get("chunks")
  @Public()
  @ApiOkResponse()
  getChunks(
    @Query("limit") limit?: number,
    @Query("offset") offset?: number
  ): Promise<{ chunks: Omit<ChunkDto, "distance">[]; total: number }> {
    return this.chatService.getChunks(
      limit ? Number(limit) : 100,
      offset ? Number(offset) : 0
    );
  }

  @Get("chunks/:id")
  @Public()
  @ApiOkResponse({ type: ChunkDto })
  getChunkById(@Param("id", ParseIntPipe) id: number): Promise<ChunkDto> {
    return this.chatService.getChunkById(id);
  }

  @Get("summaries/:sermonId")
  @Public()
  @ApiOkResponse({ type: SummaryResultDto })
  @ApiOperation({ summary: "설교 요약 목록 조회" })
  getSummaries(
    @Param("sermonId", ParseIntPipe) sermonId: number
  ): Promise<SummaryResultDto> {
    return this.chatService.getSummaries(sermonId);
  }
}
