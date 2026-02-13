import { mutationOptions } from "@tanstack/react-query";
import { chatControllerAsk, chatControllerAskPastor } from "@packages/api";

const chatMutations = {
  askSermon: (sermonId: number) =>
    mutationOptions({
      mutationFn: async (question: string) => {
        const { data } = await chatControllerAsk({
          body: {
            sermonId,
            question,
          },
        });

        return data;
      },
    }),
  askPastor: (pastorId: number) =>
    mutationOptions({
      mutationFn: async (question: string) => {
        const { data } = await chatControllerAskPastor({
          body: {
            pastorId,
            question,
          },
        });

        return data;
      },
    }),
};

export default chatMutations;
