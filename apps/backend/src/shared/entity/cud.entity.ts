import { DateTime } from "@/shared/decorators/primitives";
import { DateTime as LuxonDateTime } from "luxon";

export class CudEntity {
  @DateTime({ description: "The creation date of the entity", required: true })
  createdAt: LuxonDateTime;

  @DateTime({ description: "The update date of the entity", required: true })
  updatedAt: LuxonDateTime;

  @DateTime({ description: "The deletion date of the entity", required: true })
  deletedAt: LuxonDateTime | null;
}
