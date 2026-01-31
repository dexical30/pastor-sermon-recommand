import { mutationOptions } from "@tanstack/react-query";
import { loginIdPW } from "../login";

export const loginIDPWMutationOptions = mutationOptions({
  mutationFn: ({
    username,
    password,
  }: {
    username: string;
    password: string;
  }) => loginIdPW(username, password),
});
