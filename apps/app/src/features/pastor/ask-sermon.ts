import { chatControllerAsk, chatControllerAskPastor } from "@packages/api";

export const askSermon = async (sermonId: number, question: string) => {
  const response = await chatControllerAsk({
    body: {
      sermonId,
      question,
    },
  });


  if (response.error) {
    throw new Error(response.error as string);
  }

  return response.data;
}

export const askPastor = async (pastorId: number, question: string) => {
  const response = await chatControllerAskPastor({
    body: {
      pastorId,
      question,
    },
  });

  if (response.error) {
    throw new Error(response.error as string);
  }

  return response.data;
}