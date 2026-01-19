import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Database from "better-sqlite3";
import * as path from "path";

export interface ChunkResult {
  id: number;
  start: number;
  end: number;
  text: string;
  avg_logprob: number | null;
  no_speech_ratio: number | null;
  summary: string | null;
  topic: string | null;
  keywords: string | null;
  importance: number | null;
  distance: number;
}

interface ChunkVectorRow {
  chunk_id: number;
  embedding: Buffer;
}

interface ChunkRow {
  id: number;
  start: number;
  end: number;
  text: string;
  avg_logprob: number | null;
  no_speech_ratio: number | null;
  summary: string | null;
  topic: string | null;
  keywords: string | null;
  importance: number | null;
}

@Injectable()
export class SqliteService implements OnModuleInit, OnModuleDestroy {
  private db: Database.Database;
  private vectorCache: Map<number, number[]> = new Map();

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const dbPath =
      this.configService.get<string>("embedding.dbPath") ||
      path.join(process.cwd(), "embedding", "embeding.db");

    this.db = new Database(dbPath, { readonly: true });

    // 벡터 캐시 로드 (성능 최적화)
    this.loadVectorCache();
  }

  onModuleDestroy() {
    if (this.db) {
      this.db.close();
    }
  }

  /**
   * 벡터 데이터를 메모리에 캐시합니다
   */
  private loadVectorCache() {
    try {
      const query = `SELECT chunk_id, embedding FROM chunk_vectors`;
      const stmt = this.db.prepare(query);
      const rows = stmt.all() as ChunkVectorRow[];

      for (const row of rows) {
        const embedding = this.bufferToFloatArray(row.embedding);
        this.vectorCache.set(row.chunk_id, embedding);
      }

      console.log(`Loaded ${this.vectorCache.size} vectors into cache`);
    } catch (error) {
      console.warn("Failed to load vector cache:", error);
    }
  }

  /**
   * Buffer를 Float32Array로 변환합니다
   */
  private bufferToFloatArray(buffer: Buffer): number[] {
    const float32Array = new Float32Array(
      buffer.buffer,
      buffer.byteOffset,
      buffer.length / 4,
    );
    return Array.from(float32Array);
  }

  /**
   * 코사인 유사도를 계산합니다 (1 - cosine similarity = distance)
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error("Vectors must have the same length");
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
    if (magnitude === 0) return 1; // 거리가 최대

    const similarity = dotProduct / magnitude;
    // distance = 1 - similarity (낮을수록 유사)
    return 1 - similarity;
  }

  /**
   * 벡터 검색을 수행하여 유사한 청크를 반환합니다
   * @param embedding 검색할 임베딩 벡터 (384차원)
   * @param limit 반환할 결과 수
   * @returns 유사도 순으로 정렬된 청크 목록
   */
  searchChunks(embedding: number[], limit: number = 5): ChunkResult[] {
    // 모든 벡터와의 유사도 계산
    const similarities: { chunkId: number; distance: number }[] = [];

    for (const [chunkId, cachedEmbedding] of this.vectorCache) {
      const distance = this.cosineSimilarity(embedding, cachedEmbedding);
      similarities.push({ chunkId, distance });
    }

    // 거리 기준 정렬 (낮을수록 유사)
    similarities.sort((a, b) => a.distance - b.distance);

    // 상위 N개 선택
    const topResults = similarities.slice(0, limit);

    // 청크 정보 조회
    const results: ChunkResult[] = [];
    for (const { chunkId, distance } of topResults) {
      const chunk = this.getChunkById(chunkId);
      if (chunk) {
        results.push({ ...chunk, distance });
      }
    }

    return results;
  }

  /**
   * 특정 청크 ID로 청크를 조회합니다
   */
  getChunkById(id: number): Omit<ChunkResult, "distance"> | null {
    const query = `
      SELECT
        id, start, end, text, avg_logprob, no_speech_ratio,
        summary, topic, keywords, importance
      FROM chunks
      WHERE id = ?
    `;

    const stmt = this.db.prepare(query);
    return stmt.get(id) as ChunkRow | null;
  }

  /**
   * 모든 청크 목록을 조회합니다
   */
  getAllChunks(
    limit: number = 100,
    offset: number = 0,
  ): Omit<ChunkResult, "distance">[] {
    const query = `
      SELECT
        id, start, end, text, avg_logprob, no_speech_ratio,
        summary, topic, keywords, importance
      FROM chunks
      ORDER BY start
      LIMIT ? OFFSET ?
    `;

    const stmt = this.db.prepare(query);
    return stmt.all(limit, offset) as ChunkRow[];
  }

  /**
   * 청크 총 개수를 반환합니다
   */
  getChunkCount(): number {
    const query = `SELECT COUNT(*) as count FROM chunks`;
    const stmt = this.db.prepare(query);
    const result = stmt.get() as { count: number };
    return result.count;
  }

  /**
   * Raw SQL 쿼리 실행 (읽기 전용)
   */
  rawQuery<T>(query: string, params: unknown[] = []): T[] {
    const stmt = this.db.prepare(query);
    return stmt.all(...params) as T[];
  }
}
