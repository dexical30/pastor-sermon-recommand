import { DomainException } from "@/common/exception";

export class PastorNotFoundException extends DomainException {
  constructor(id: number) {
    super(`Pastor with id ${id} not found`, "PASTOR_NOT_FOUND");
  }
}
