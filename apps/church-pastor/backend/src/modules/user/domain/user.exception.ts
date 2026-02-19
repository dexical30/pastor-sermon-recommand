import { DomainException } from "@/common/exception";

export class UserNotFoundException extends DomainException {
  constructor(id: number) {
    super(`User with id ${id} not found`, "USER_NOT_FOUND");
  }
}

export class UsernameAlreadyExistsException extends DomainException {
  constructor(username: string) {
    super(`Username '${username}' already exists`, "USERNAME_ALREADY_EXISTS");
  }
}

export class InvalidUserDataException extends DomainException {
  constructor(message: string) {
    super(message, "INVALID_USER_DATA");
  }
}
