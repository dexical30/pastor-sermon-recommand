import { adminSermonJobControllerRetry } from "@packages/api/sdk.gen";
import { mutationOptions } from "@tanstack/react-query";

const mutations = {
  retry: () =>
    mutationOptions({
      mutationFn: async (id: number) => {
        const { data } = await adminSermonJobControllerRetry({
          path: { id },
        });

        return data;
      },
    }),
};

export default mutations;
