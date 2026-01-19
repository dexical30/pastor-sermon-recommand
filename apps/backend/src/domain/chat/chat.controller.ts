import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import { ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { Public } from "../auth/strategy/jwt.guard";
import { ChatService } from "./chat.service";
import { ChunkDto, SearchQueryDto, SearchResultDto } from "./dto";

@ApiTags("Chat")
@Controller("chat")
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post("search")
  @Public()
  @ApiOkResponse({ type: SearchResultDto })
  search(@Body() searchQuery: SearchQueryDto): Promise<SearchResultDto> {
    return this.chatService.search(searchQuery);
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
}
