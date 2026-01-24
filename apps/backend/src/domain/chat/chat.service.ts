import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import OpenAI from "openai";
import { PrismaService } from "../../shared/prisma/prisma.service";
import {
  AskPastorQueryDto,
  AskQueryDto,
  AskResultDto,
  ChunkDto,
  SearchQueryDto,
  SearchResultDto,
} from "./dto";
import { SummaryDto } from "./dto/summary.dto";

interface VectorSearchResult {
  id: number;
  chunkId: number;
  distance: number;
}

@Injectable()
export class ChatService {
  private readonly openai: OpenAI;
  private readonly embeddingModel = "text-embedding-3-small";
  private readonly embeddingDimension = 1536;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>("ai.openai.apiKey"),
    });
  }

  /**
   * 텍스트를 임베딩 벡터로 변환합니다 (OpenAI)
   */
  private async generateEmbedding(text: string): Promise<number[]> {
    const response = await this.openai.embeddings.create({
      model: this.embeddingModel,
      input: text,
      dimensions: this.embeddingDimension,
    });

    const embedding = response.data[0]?.embedding;
    if (!embedding) {
      throw new Error("Failed to generate embedding");
    }
    return embedding;
  }

  /**
   * 텍스트 쿼리로 유사한 청크를 검색합니다
   */
  async search(searchQuery: SearchQueryDto): Promise<SearchResultDto> {
    const { sermonId, query, limit = 5 } = searchQuery;

    // 쿼리 텍스트를 임베딩으로 변환
    const embedding = await this.generateEmbedding(query);
    const embeddingStr = `[${embedding.join(",")}]`;

    // pgvector로 유사도 검색 (코사인 거리)
    const vectorResults = await this.prisma.$queryRaw<VectorSearchResult[]>`
      SELECT
        scv.id,
        scv."chunkId",
        scv.embedding <=> ${embeddingStr}::vector AS distance
      FROM sermon_chunk_vector scv
      INNER JOIN sermon_chunk sc ON sc.id = scv."chunkId"
      WHERE sc."sermonId" = ${sermonId}
      ORDER BY distance
      LIMIT ${limit}
    `;

    // 청크 ID 목록 추출
    const chunkIds = vectorResults.map((r) => r.chunkId);

    if (chunkIds.length === 0) {
      return { chunks: [], query, total: 0 };
    }

    // 청크 상세 정보 조회
    const chunks = await this.prisma.sermonChunk.findMany({
      where: { id: { in: chunkIds } },
      include: { sermon: { select: { id: true, title: true } } },
    });

    // 거리 정보와 결합
    const distanceMap = new Map(
      vectorResults.map((r) => [r.chunkId, r.distance])
    );
    const sortedChunks = chunks
      .map((chunk) => ({
        ...chunk,
        distance: distanceMap.get(chunk.id) || 0,
      }))
      .sort((a, b) => a.distance - b.distance);

    return {
      chunks: sortedChunks.map((chunk) => this.toChunkDto(chunk)),
      query,
      total: sortedChunks.length,
    };
  }

  /**
   * 청크를 DTO로 변환합니다
   */
  private toChunkDto(chunk: any): ChunkDto {
    return {
      id: chunk.id,
      start: chunk.startAt,
      end: chunk.endAt,
      text: chunk.text,
      avgLogprob: chunk.avgLogprob,
      noSpeechRatio: chunk.noSpeechRatio,
      summary: chunk.summary,
      topic: chunk.topic,
      keywords: chunk.keywords,
      importance: chunk.importance,
      distance: chunk.distance || 0,
      sermonId: chunk.sermonId,
      sermonTitle: chunk.sermon?.title,
    };
  }

  /**
   * 특정 청크를 ID로 조회합니다
   */
  async getChunkById(id: number): Promise<ChunkDto | null> {
    const chunk = await this.prisma.sermonChunk.findUnique({
      where: { id },
      include: { sermon: { select: { id: true, title: true } } },
    });

    if (!chunk) return null;

    return this.toChunkDto({ ...chunk, distance: 0 });
  }

  /**
   * 모든 청크 목록을 조회합니다
   */
  async getChunks(
    limit: number = 100,
    offset: number = 0
  ): Promise<{ chunks: Omit<ChunkDto, "distance">[]; total: number }> {
    const [chunks, total] = await Promise.all([
      this.prisma.sermonChunk.findMany({
        take: limit,
        skip: offset,
        orderBy: { startAt: "asc" },
        include: { sermon: { select: { id: true, title: true } } },
      }),
      this.prisma.sermonChunk.count(),
    ]);

    return {
      chunks: chunks.map((chunk) => ({
        id: chunk.id,
        start: chunk.startAt,
        end: chunk.endAt,
        text: chunk.text,
        avgLogprob: chunk.avgLogprob,
        noSpeechRatio: chunk.noSpeechRatio,
        summary: chunk.summary,
        topic: chunk.topic,
        keywords: chunk.keywords,
        importance: chunk.importance,
        sermonId: chunk.sermonId,
        sermonTitle: chunk.sermon?.title,
      })),
      total,
    };
  }

  /**
   * 목사님의 전체 설교를 기준으로 질문에 대해 관련 청크를 검색하고 AI로 답변을 생성합니다 (RAG)
   */
  async askPastor(askQuery: AskPastorQueryDto): Promise<AskResultDto> {
    const { pastorId, question, limit = 5 } = askQuery;

    // 1. 쿼리 텍스트를 임베딩으로 변환
    const embedding = await this.generateEmbedding(question);
    const embeddingStr = `[${embedding.join(",")}]`;

    // 2. 목사님의 모든 설교 청크에서 유사도 검색 (pgvector)
    const vectorResults = await this.prisma.$queryRaw<VectorSearchResult[]>`
      SELECT
        scv.id,
        scv."chunkId",
        scv.embedding <=> ${embeddingStr}::vector AS distance
      FROM sermon_chunk_vector scv
      INNER JOIN sermon_chunk sc ON sc.id = scv."chunkId"
      INNER JOIN sermon s ON s.id = sc."sermonId"
      WHERE s."pastorId" = ${pastorId}
      ORDER BY distance
      LIMIT ${limit}
    `;

    // 청크 ID 목록 추출
    const chunkIds = vectorResults.map((r) => r.chunkId);

    if (chunkIds.length === 0) {
      return {
        answer: "관련된 설교 내용을 찾을 수 없습니다.",
        sources: [],
        question,
      };
    }

    // 3. 청크 상세 정보 조회
    const chunks = await this.prisma.sermonChunk.findMany({
      where: { id: { in: chunkIds } },
      include: { sermon: { select: { id: true, title: true } } },
    });

    // 거리 정보와 결합
    const distanceMap = new Map(
      vectorResults.map((r) => [r.chunkId, r.distance])
    );
    const sortedChunks = chunks
      .map((chunk) => ({
        ...chunk,
        distance: distanceMap.get(chunk.id) || 0,
      }))
      .sort((a, b) => a.distance - b.distance);

    // 4. 컨텍스트 구성
    const context = sortedChunks
      .map(
        (chunk, i) =>
          `[출처 ${i + 1}: ${chunk.sermon?.title || "설교"} (${this.formatTime(chunk.startAt)} ~ ${this.formatTime(chunk.endAt)})]\n${chunk.text}`
      )
      .join("\n\n");

    // 5. OpenAI로 답변 생성
    const completion = await this.openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `당신은 설교 내용을 바탕으로 질문에 답변하는 도우미입니다.
주어진 설교 내용만을 참고하여 답변하세요.
답변할 때 출처 번호를 인용해주세요 (예: [출처 1]).
설교 내용에 없는 정보는 추측하지 마세요.`,
        },
        {
          role: "user",
          content: `다음 설교 내용을 참고하여 질문에 답변해주세요.

## 설교 내용
${context}


## 질문
${question}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const answer =
      completion.choices[0]?.message?.content || "답변을 생성할 수 없습니다.";

    return {
      answer,
      sources: sortedChunks.map((chunk) => ({
        id: chunk.id,
        sermonId: chunk.sermonId,
        sermonTitle: chunk.sermon?.title,
        start: chunk.startAt,
        end: chunk.endAt,
        text: chunk.text,
        distance: chunk.distance,
      })),
      question,
    };
  }

  /**
   * 특정 설교를 기준으로 질문에 대해 관련 청크를 검색하고 AI로 답변을 생성합니다 (RAG)
   */
  async ask(askQuery: AskQueryDto): Promise<AskResultDto> {
    const { sermonId, question, limit = 5 } = askQuery;

    // 1. 관련 청크 검색
    const searchResult = await this.search({
      query: question,
      limit,
      sermonId,
    });

    if (searchResult.chunks.length === 0) {
      return {
        answer: "관련된 설교 내용을 찾을 수 없습니다.",
        sources: [],
        question,
      };
    }

    // 2. 컨텍스트 구성
    const context = searchResult.chunks
      .map(
        (chunk, i) =>
          `[출처 ${i + 1}: ${chunk.sermonTitle || "설교"} (${this.formatTime(chunk.start)} ~ ${this.formatTime(chunk.end)})]\n${chunk.text}`
      )
      .join("\n\n");

    const sermonSummary = await this.prisma.sermonSummary.findFirst({
      where: { sermonId, summaryType: "SERMON" },
      orderBy: { startAt: "asc" },
    });

    // 3. OpenAI로 답변 생성
    const completion = await this.openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `당신은 설교 내용을 바탕으로 질문에 답변하는 도우미입니다.
주어진 설교 내용만을 참고하여 답변하세요.
답변할 때 출처 번호를 인용해주세요 (예: [출처 1]).
설교 내용에 없는 정보는 추측하지 마세요.`,
        },
        {
          role: "user",
          content: `다음 설교 내용을 참고하여 질문에 답변해주세요.

## 설교 요약
${sermonSummary?.summary || ""}

## 설교 내용
${context}


## 질문
${question}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const answer =
      completion.choices[0]?.message?.content || "답변을 생성할 수 없습니다.";

    return {
      answer,
      sources: searchResult.chunks.map((chunk) => ({
        id: chunk.id,
        sermonId: chunk.sermonId,
        sermonTitle: chunk.sermonTitle,
        start: chunk.start,
        end: chunk.end,
        text: chunk.text,
        distance: chunk.distance,
      })),
      question,
    };
  }

  async getSummaries(sermonId: number): Promise<{ summaries: SummaryDto[] }> {
    const summaries = await this.prisma.sermonSummary.findMany({
      where: { sermonId },
    });
    return {
      summaries: summaries.map((summary) => this.toSummaryDto(summary)),
    };
  }

  /**
   * ms를 시:분:초 형식으로 변환
   */
  private formatTime(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}:${String(minutes % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    }
    return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
  }

  private toSummaryDto(summary: any): SummaryDto {
    return {
      id: summary.id,
      sermonId: summary.sermonId,
      summary: summary.summary,
      startAt: summary.startAt,
      endAt: summary.endAt,
      summaryType: summary.summaryType,
    };
  }
}
