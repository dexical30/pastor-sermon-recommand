export abstract class DomainException extends Error {
  constructor(
    message: string,
    public readonly code: string
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class EntityNotFoundException extends DomainException {
  constructor(entityName: string, id: string | number) {
    super(`${entityName} with id ${id} not found`, "ENTITY_NOT_FOUND");
  }
}

export class EntityAlreadyExistsException extends DomainException {
  constructor(entityName: string, field: string, value: string) {
    super(
      `${entityName} with ${field} '${value}' already exists`,
      "ENTITY_ALREADY_EXISTS"
    );
  }
}

export class InvalidCredentialsException extends DomainException {
  constructor() {
    super("Invalid credentials", "INVALID_CREDENTIALS");
  }
}

export class UnauthorizedException extends DomainException {
  constructor(message = "Unauthorized") {
    super(message, "UNAUTHORIZED");
  }
}

export class ForbiddenException extends DomainException {
  constructor(message = "Forbidden") {
    super(message, "FORBIDDEN");
  }
}
