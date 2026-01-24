import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Public } from "../auth/strategy/jwt.guard";
import { ChatService } from "./chat.service";
import {
  AskPastorQueryDto,
  AskQueryDto,
  AskResultDto,
  ChunkDto,
  SearchQueryDto,
  SearchResultDto,
} from "./dto";
import { SummaryResultDto } from "./dto/summary.dto";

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
  async getChunkById(@Param("id") id: string): Promise<ChunkDto> {
    const chunk = await this.chatService.getChunkById(Number(id));
    if (!chunk) {
      throw new NotFoundException(`Chunk with ID ${id} not found`);
    }
    return chunk;
  }

  @Get("summaries/:sermonId")
  @Public()
  @ApiOkResponse({ type: SummaryResultDto })
  @ApiOperation({ summary: "설교 요약 목록 조회" })
  async getSummaries(
    @Param("sermonId") sermonId: string
  ): Promise<SummaryResultDto> {
    return await this.chatService.getSummaries(Number(sermonId));
  }
}
