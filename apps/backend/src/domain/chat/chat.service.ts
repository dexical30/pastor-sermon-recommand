import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ChunkResult, SqliteService } from "../../shared/sqlite";
import { ChunkDto, SearchQueryDto, SearchResultDto } from "./dto";

@Injectable()
export class ChatService {
  private readonly embeddingDimension = 384;

  constructor(
    private readonly sqliteService: SqliteService,
    private readonly configService: ConfigService
  ) {}

  /**
   * 텍스트를 임베딩 벡터로 변환합니다
   */
  private async generateEmbedding(text: string): Promise<number[]> {
    const geminiKey = this.configService.get<string>("ai.gemini.apiKey");

    if (geminiKey) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "models/text-embedding-004",
            content: { parts: [{ text }] },
            taskType: "RETRIEVAL_QUERY",
            outputDimensionality: this.embeddingDimension,
          }),
        }
      );

      const data = await response.json();
      return data.embedding.values;
    }

    throw new Error("No embedding API key configured (ai.gemini.apiKey)");
  }

  /**
   * 청크 결과를 DTO로 변환합니다
   */
  private toChunkDto(chunk: ChunkResult): ChunkDto {
    return {
      id: chunk.id,
      start: chunk.start,
      end: chunk.end,
      text: chunk.text,
      avgLogprob: chunk.avg_logprob,
      noSpeechRatio: chunk.no_speech_ratio,
      summary: chunk.summary,
      topic: chunk.topic,
      keywords: chunk.keywords,
      importance: chunk.importance,
      distance: chunk.distance,
    };
  }

  /**
   * 텍스트 쿼리로 유사한 청크를 검색합니다
   */
  async search(searchQuery: SearchQueryDto): Promise<SearchResultDto> {
    const { query, limit = 5 } = searchQuery;

    // 쿼리 텍스트를 임베딩으로 변환
    const embedding = await this.generateEmbedding(query);

    // SQLite에서 벡터 검색 수행
    const chunks = this.sqliteService.searchChunks(embedding, limit);

    return {
      chunks: chunks.map((chunk) => this.toChunkDto(chunk)),
      query,
      total: chunks.length,
    };
  }

  /**
   * 특정 청크를 ID로 조회합니다
   */
  async getChunkById(id: number): Promise<ChunkDto | null> {
    const chunk = this.sqliteService.getChunkById(id);
    if (!chunk) return null;

    return { ...this.toChunkDto({ ...chunk, distance: 0 }), distance: 0 };
  }

  /**
   * 모든 청크 목록을 조회합니다
   */
  async getChunks(
    limit: number = 100,
    offset: number = 0
  ): Promise<{ chunks: Omit<ChunkDto, "distance">[]; total: number }> {
    const chunks = this.sqliteService.getAllChunks(limit, offset);
    const total = this.sqliteService.getChunkCount();

    return {
      chunks: chunks.map((chunk) => ({
        id: chunk.id,
        start: chunk.start,
        end: chunk.end,
        text: chunk.text,
        avgLogprob: chunk.avg_logprob,
        noSpeechRatio: chunk.no_speech_ratio,
        summary: chunk.summary,
        topic: chunk.topic,
        keywords: chunk.keywords,
        importance: chunk.importance,
      })),
      total,
    };
  }
}
