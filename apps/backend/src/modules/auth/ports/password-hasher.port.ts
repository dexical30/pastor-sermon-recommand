export interface PasswordHasherPort {
  hash(password: string): string;
  compare(password: string, hashedPassword: string): boolean;
}

export const PASSWORD_HASHER_PORT = Symbol("PASSWORD_HASHER_PORT");
