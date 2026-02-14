const queryKeys = {
  root: () => ["user"] as const,
  me: () => [...queryKeys.root(), "me"] as const,
};

export default queryKeys;
