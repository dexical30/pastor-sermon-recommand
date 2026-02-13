import { pastorControllerFindOne } from "@packages/api";

export const queryPastorDetailOptions = (pastorId: number) => ({
  queryKey: ["pastor", pastorId],
  queryFn: () =>
    pastorControllerFindOne({
      path: {
        id: pastorId,
      },
    }),
});
