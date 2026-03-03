const pastorQueryKeys = {
  root: () => ["pastor"] as const,
  detail: (pastorId: number) => [...pastorQueryKeys.root(), pastorId] as const,
};

export default pastorQueryKeys;
