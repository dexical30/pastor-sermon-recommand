import { client } from "@/api/client";
import { formDataBodySerializer } from "@packages/api/client";
import type { PastorResponseDto } from "@packages/api/types.gen";
import { mutationOptions } from "@tanstack/react-query";

export type AdminCreatePastorInput = {
  name: string;
  thumbnail?: File;
  description: string;
};

export const createAdminPastorMutationOptions = mutationOptions({
  mutationFn: async (payload: AdminCreatePastorInput) => {
    const body = {
      name: payload.name,
      description: payload.description,
      thumbnail: payload.thumbnail,
    };
    const { data, error } = await client.post<PastorResponseDto>({
      url: "/api/v1/admin/pastor",
      body,
      bodySerializer: formDataBodySerializer.bodySerializer,
      security: [{ scheme: "bearer", type: "http" }],
    });

    if (error) {
      throw error;
    }

    return data;
  },
});
