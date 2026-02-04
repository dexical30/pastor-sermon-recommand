import { sermonControllerAsk } from "@packages/api/sdk.gen";
import { mutationOptions } from "@tanstack/react-query";

export const sermonAskMutationOptions = mutationOptions({
  mutationFn: async ({
    id,
    question,
  }: {
    id: string;
    question: string;
  }) => {
    const { data, error } = await sermonControllerAsk({
      path: { id },
      query: { question },
    });

    if (error) {
      throw error;
    }

    return data;
  },
});
