-- @param {String} $1:embeddingStr Embedding vector as string (e.g. '[0.1,...]')
-- @param {Int} $2:sermonId? Optional sermon ID to filter by; omit (null) to search all sermons
-- @param {Int} $3:limit Max number of results to return
SELECT
  scv.id,
  scv."chunkId",
  (scv.embedding <=> $1::vector) AS distance
FROM sermon_chunk_vector scv
INNER JOIN sermon_chunk sc ON sc.id = scv."chunkId"
WHERE ($2::int IS NULL OR sc."sermonId" = $2::int)
ORDER BY distance
LIMIT $3
