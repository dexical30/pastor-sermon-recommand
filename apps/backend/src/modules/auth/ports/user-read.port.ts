export interface UserReadResult {
  id: number;
  nickname: string;
  role: string;
}

export interface LocalAuthReadResult {
  id: number;
  username: string;
  password: string;
  user: UserReadResult;
}

export interface UserReadPort {
  findById(id: number): Promise<UserReadResult | null>;
  findByUsername(username: string): Promise<LocalAuthReadResult | null>;
}

export const USER_READ_PORT = Symbol("USER_READ_PORT");
