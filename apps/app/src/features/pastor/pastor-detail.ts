import { pastorControllerFindOne } from "@/src/api";

export const queryPastorDetailOptions = (pastorId: number) => ({
  queryKey: ["pastor", pastorId],
  queryFn: () => pastorControllerFindOne({
    path: {
      id: pastorId.toString(),
    },
  }),
});