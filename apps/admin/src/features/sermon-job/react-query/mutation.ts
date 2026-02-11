import { adminSermonJobControllerRetry } from "@packages/api/sdk.gen";

export const retrySermonJobMutationOptions = {
  mutationFn: async (id: number) => {
    const { data, error } = await adminSermonJobControllerRetry({
      path: { id },
    });

    if (error) {
      throw error;
    }

    return data;
  },
};
