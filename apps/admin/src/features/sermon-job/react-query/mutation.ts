import { client } from "@/api/client";
import type { SermonJobResponseDto } from "./query";

export const retrySermonJobMutationOptions = {
  mutationFn: async (id: number) => {
    const { data, error } = await client.post<SermonJobResponseDto>({
      url: `/api/v1/admin/sermon-job/${id}/retry`,
      security: [{ scheme: "bearer", type: "http" }],
    });

    if (error) {
      throw error;
    }

    return data;
  },
};
