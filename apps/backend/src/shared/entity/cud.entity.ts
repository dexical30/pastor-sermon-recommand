import { DateTime } from "@/shared/decorators/primitives";

export class CudEntity {
  @DateTime({ description: "The creation date of the entity", required: true })
  createdAt: Date;

  @DateTime({ description: "The update date of the entity", required: true })
  updatedAt: Date;

  @DateTime({ description: "The deletion date of the entity", required: true })
  deletedAt: Date | null;
}
