export type UsersListQueryParams = {
  page?: number;
  limit?: number;
};

export type AdminCreateUserInput = {
  username: string;
  password: string;
  nickname?: string;
  role?: "USER" | "ADMIN";
};

export type AdminUpdateUserInput = {
  id: number;
  nickname?: string;
  role?: "USER" | "ADMIN";
};
