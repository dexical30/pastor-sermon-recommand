import { DomainException } from "@/common/exception";

export class SermonNotFoundException extends DomainException {
  constructor(id: number) {
    super(`Sermon with id ${id} not found`, "SERMON_NOT_FOUND");
  }
}

export class PastorNotFoundException extends DomainException {
  constructor(id: number) {
    super(`Pastor with id ${id} not found`, "PASTOR_NOT_FOUND");
  }
}
