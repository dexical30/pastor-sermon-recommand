const queryKeys = {
  root: () => ["sermon-jobs"] as const,
  list: () => [...queryKeys.root(), "list"] as const,
};

export default queryKeys;
