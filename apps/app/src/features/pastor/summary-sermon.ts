import { chatControllerGetSummaries } from "@packages/api/sdk.gen";
import { queryOptions } from "@tanstack/react-query";

export const summarySermon = async (sermonId: number) => {
  const response = await chatControllerGetSummaries({
    path: {
      sermonId: sermonId.toString(),
    },
  });

  if (response.error) {
    throw new Error(response.error as string);
  }

  return response.data;
}

export const querySummarySermonOptions = (sermonId: number) => queryOptions({
  queryKey: ["summary-sermon", sermonId],
  queryFn: () => summarySermon(sermonId),
});