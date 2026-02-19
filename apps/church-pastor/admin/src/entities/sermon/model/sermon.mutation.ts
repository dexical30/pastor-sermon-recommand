import {
  adminSermonControllerCreateSermonByYoutubeUrl,
  sermonControllerAsk,
} from "@packages/api/sdk.gen";
import { mutationOptions } from "@tanstack/react-query";
import type { AdminCreateSermonInput } from "./sermon.types";

const mutations = {
  ask: () =>
    mutationOptions({
      mutationFn: async ({
        id,
        question,
      }: {
        id: string;
        question: string;
      }) => {
        const { data, error } = await sermonControllerAsk({
          path: { id: Number(id) },
          query: { question },
        });

        if (error) {
          throw error;
        }

        return data;
      },
    }),
  createByYoutubeUrl: () =>
    mutationOptions({
      mutationFn: async (payload: AdminCreateSermonInput) => {
        const { error } = await adminSermonControllerCreateSermonByYoutubeUrl({
          body: payload,
        });

        if (error) {
          throw error;
        }
      },
    }),
};

export default mutations;
