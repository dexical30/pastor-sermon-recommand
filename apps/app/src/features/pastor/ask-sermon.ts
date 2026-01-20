import { chatControllerAsk } from "@/src/api";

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