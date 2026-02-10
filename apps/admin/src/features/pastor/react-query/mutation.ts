import { adminPastorControllerCreate } from "@packages/api/sdk.gen";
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

    const { data, error } = await adminPastorControllerCreate({
      body,
    });

    if (error) {
      throw error;
    }

    return data;
  },
});
