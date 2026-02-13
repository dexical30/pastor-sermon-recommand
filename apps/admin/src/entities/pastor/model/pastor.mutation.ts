import { adminPastorControllerCreate } from "@packages/api/sdk.gen";
import { mutationOptions } from "@tanstack/react-query";
import type { AdminCreatePastorInput } from "./pastor.types";

const mutations = {
  create: () =>
    mutationOptions({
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
    }),
};

export default mutations;
