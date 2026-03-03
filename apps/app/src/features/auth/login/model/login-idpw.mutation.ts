import { mutationOptions } from "@tanstack/react-query";
import { loginIdPW } from "../api/login-idpw";
import { validateLoginForm, type LoginFormValues } from "../lib/login-form";

export const loginIDPWMutationOptions = mutationOptions({
  mutationFn: async ({ username, password }: LoginFormValues) => {
    validateLoginForm({ username, password });
    return loginIdPW(username, password);
  },
});
