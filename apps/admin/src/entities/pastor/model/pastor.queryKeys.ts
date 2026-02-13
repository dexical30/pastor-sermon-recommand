const queryKeys = {
  root: () => ["pastors"] as const,
  list: () => [...queryKeys.root()] as const,
  listWithCounts: () => [...queryKeys.root(), "with-sermon-counts"] as const,
};

export default queryKeys;
