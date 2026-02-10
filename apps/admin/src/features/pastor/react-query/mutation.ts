import { client } from "@/api/client";
import type { PastorResponseDto } from "@packages/api/types.gen";
import { mutationOptions } from "@tanstack/react-query";

export type AdminCreatePastorInput = {
  name: string;
  thumbnail: string;
  description: string;
};

export const createAdminPastorMutationOptions = mutationOptions({
  mutationFn: async (payload: AdminCreatePastorInput) => {
    const { data, error } = await client.post<PastorResponseDto>({
      url: "/api/v1/admin/pastor",
      body: payload,
      security: [{ scheme: "bearer", type: "http" }],
      headers: { "Content-Type": "application/json" },
    });

    if (error) {
      throw error;
    }

    return data;
  },
});
