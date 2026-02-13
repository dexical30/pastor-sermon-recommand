const sermonQueryKeys = {
  root: () => ["sermon"] as const,
  list: (pastorId: number) => [...sermonQueryKeys.root(), pastorId] as const,
  detail: (sermonId: number) => [...sermonQueryKeys.root(), "detail", sermonId] as const,
  timeline: (sermonId: number) => [...sermonQueryKeys.root(), "timeline", sermonId] as const,
  summary: (sermonId: number) => [...sermonQueryKeys.root(), "summary", sermonId] as const,
};

export default sermonQueryKeys;
