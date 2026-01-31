import { hashSync, compareSync, genSaltSync } from "bcrypt";

interface HashPasswordOptions {
  round?: number;
}

export const hashPassword = (
  password: string,
  options: HashPasswordOptions = { round: 10 }
) => {
  const salt = genSaltSync(options.round);
  return hashSync(password, salt);
};

export const comparePassword = (password: string, hash: string) => {
  return compareSync(password, hash);
};
