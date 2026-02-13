import { chatControllerSearch } from "@packages/api/sdk.gen";
import { mutationOptions } from "@tanstack/react-query";

const mutations = {
  searchSermon: () =>
    mutationOptions({
      mutationFn: async ({
        query,
        limit,
        sermonId,
      }: {
        query: string;
        limit?: number;
        sermonId?: number;
      }) => {
        const { data, error } = await chatControllerSearch({
          body: { query, limit, sermonId },
        });

        if (error) {
          throw error;
        }

        return data;
      },
    }),
};

export default mutations;
