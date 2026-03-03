import { DomainException } from "@/common/exception";

export class ChunkNotFoundException extends DomainException {
  constructor(id: number) {
    super(`Chunk with id ${id} not found`, "CHUNK_NOT_FOUND");
  }
}

export class EmbeddingGenerationException extends DomainException {
  constructor() {
    super("Failed to generate embedding", "EMBEDDING_GENERATION_FAILED");
  }
}
