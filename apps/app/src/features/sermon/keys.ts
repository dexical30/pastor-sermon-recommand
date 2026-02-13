export const queryKeys = {
  root: () => ["sermon"] as const,
  list: (pastorId: number) => [...queryKeys.root(), pastorId] as const,
  detail: (sermonId: number) =>
    [...queryKeys.root(), "detail", sermonId] as const,
  timeline: (sermonId: number) =>
    [...queryKeys.root(), "timeline", sermonId] as const,
  summary: (sermonId: number) =>
    [...queryKeys.root(), "summary", sermonId] as const,
};
