import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import OpenAI from "openai";
import {
  ChunkNotFoundException,
  EmbeddingGenerationException,
} from "../domain/chat.exception";
import { ChatRepository } from "../repository/chat.repository";

export interface SearchParams {
  sermonId?: number;
  query: string;
  limit?: number;
}

export interface AskParams {
  sermonId: number;
  question: string;
  limit?: number;
}

export interface AskPastorParams {
  pastorId: number;
  question: string;
  limit?: number;
}

export interface ChunkResult {
  id: number;
  start: number;
  end: number;
  text: string;
  avgLogprob: number | null;
  noSpeechRatio: number | null;
  summary: string | null;
  topic: string | null;
  keywords: string | null;
  importance: number | null;
  distance: number;
  sermonId: number;
  sermonTitle?: string;
}

export interface SearchResult {
  chunks: ChunkResult[];
  query: string;
  total: number;
}

export interface AskResult {
  answer: string;
  sources: any[];
  question: string;
}

export interface SummaryResult {
  id: number;
  sermonId: number;
  summary: string;
  startAt: number | null;
  endAt: number | null;
  summaryType: string;
}

@Injectable()
export class ChatService {
  private readonly openai: OpenAI;
  private readonly embeddingModel = "text-embedding-3-small";
  private readonly embeddingDimension = 1536;

  constructor(
    private readonly chatRepository: ChatRepository,
    private readonly configService: ConfigService
  ) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>("ai.openai.apiKey"),
    });
  }

  private async generateEmbedding(text: string): Promise<number[]> {
    const response = await this.openai.embeddings.create({
      model: this.embeddingModel,
      input: text,
      dimensions: this.embeddingDimension,
    });

    const embedding = response.data[0]?.embedding;
    if (!embedding) {
      throw new EmbeddingGenerationException();
    }
    return embedding;
  }

  async search(params: SearchParams): Promise<SearchResult> {
    const { sermonId, query, limit = 5 } = params;

    const embedding = await this.generateEmbedding(query);
    const embeddingStr = `[${embedding.join(",")}]`;

    const vectorResults = await this.chatRepository.searchBySermon(
      embeddingStr,
      {
        sermonId,
        limit: limit ?? 5,
      }
    );

    const chunkIds = vectorResults.map((r) => r.chunkId);

    if (chunkIds.length === 0) {
      return { chunks: [], query, total: 0 };
    }

    const chunks = await this.chatRepository.findChunksByIds(chunkIds);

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
      chunks: sortedChunks.map((chunk) => this.toChunkResult(chunk)),
      query,
      total: sortedChunks.length,
    };
  }

  async ask(params: AskParams): Promise<AskResult> {
    const { sermonId, question, limit = 5 } = params;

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

    const context = searchResult.chunks
      .map(
        (chunk, i) =>
          `[출처 ${i + 1}: ${chunk.sermonTitle || "설교"} (${this.formatTime(chunk.start)} ~ ${this.formatTime(chunk.end)})]\n${chunk.text}`
      )
      .join("\n\n");

    const sermonSummary = await this.chatRepository.findSermonSummary(sermonId);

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

  async askPastor(params: AskPastorParams): Promise<AskResult> {
    const { pastorId, question, limit = 5 } = params;

    const embedding = await this.generateEmbedding(question);
    const embeddingStr = `[${embedding.join(",")}]`;

    const vectorResults = await this.chatRepository.searchByPastor(
      pastorId,
      embeddingStr,
      limit
    );

    const chunkIds = vectorResults.map((r) => r.chunkId);

    if (chunkIds.length === 0) {
      return {
        answer: "관련된 설교 내용을 찾을 수 없습니다.",
        sources: [],
        question,
      };
    }

    const chunks = await this.chatRepository.findChunksByIds(chunkIds);

    const distanceMap = new Map(
      vectorResults.map((r) => [r.chunkId, r.distance])
    );
    const sortedChunks = chunks
      .map((chunk) => ({
        ...chunk,
        distance: distanceMap.get(chunk.id) || 0,
      }))
      .sort((a, b) => a.distance - b.distance);

    const context = sortedChunks
      .map(
        (chunk, i) =>
          `[출처 ${i + 1}: ${chunk.sermon?.title || "설교"} (${this.formatTime(chunk.startAt)} ~ ${this.formatTime(chunk.endAt)})]\n${chunk.text}`
      )
      .join("\n\n");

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

  async getChunkById(id: number): Promise<ChunkResult> {
    const chunk = await this.chatRepository.findChunkById(id);

    if (!chunk) {
      throw new ChunkNotFoundException(id);
    }

    return this.toChunkResult({ ...chunk, distance: 0 });
  }

  async getChunks(
    limit: number = 100,
    offset: number = 0
  ): Promise<{ chunks: Omit<ChunkResult, "distance">[]; total: number }> {
    const [chunks, total] = await Promise.all([
      this.chatRepository.findChunks({ limit, offset }),
      this.chatRepository.countChunks(),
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

  async getSummaries(
    sermonId: number
  ): Promise<{ summaries: SummaryResult[] }> {
    const summaries = await this.chatRepository.findSummaries(sermonId);

    return {
      summaries: summaries.map((summary) => ({
        id: summary.id,
        sermonId: summary.sermonId,
        summary: summary.summary,
        startAt: summary.startAt,
        endAt: summary.endAt,
        summaryType: summary.summaryType,
      })),
    };
  }

  private toChunkResult(chunk: any): ChunkResult {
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

  private formatTime(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}:${String(minutes % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    }
    return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
  }
}
