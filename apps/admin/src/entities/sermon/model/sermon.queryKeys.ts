const queryKeys = {
  root: () => ["sermons"] as const,
  list: (pastorId?: number) =>
    [...queryKeys.root(), pastorId ?? "all"] as const,
  detail: (id: string) => ["sermon", "detail", id] as const,
  timeline: (id: string) => ["sermon", "timeline", id] as const,
  summary: (id: string) => ["sermon", "summary", id] as const,
  chunks: (id: string) => ["sermon", "chunks", id] as const,
};

export default queryKeys;
