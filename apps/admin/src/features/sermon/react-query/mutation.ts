import {
  adminSermonControllerCreateSermonByYoutubeUrl,
  sermonControllerAsk,
} from "@packages/api/sdk.gen";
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
      path: { id: Number(id) },
      query: { question },
    });

    if (error) {
      throw error;
    }

    return data;
  },
});

export type AdminCreateSermonInput = {
  title: string;
  description: string;
  youtubeUrl: string;
  pastorId: number;
};

export const createAdminSermonMutationOptions = mutationOptions({
  mutationFn: async (payload: AdminCreateSermonInput) => {
    const { error } = await adminSermonControllerCreateSermonByYoutubeUrl({
      body: payload,
    });

    if (error) {
      throw error;
    }
  },
});
