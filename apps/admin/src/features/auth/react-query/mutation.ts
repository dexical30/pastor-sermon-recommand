import { mutationOptions } from "@tanstack/react-query";
import {
  userControllerCreateAdmin,
  userControllerUpdate,
} from "@api/sdk.gen";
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

export const createUserMutationOptions = mutationOptions({
  mutationFn: async ({
    username,
    password,
  }: {
    username: string;
    password: string;
  }) => {
    const { data, error } = await userControllerCreateAdmin({
      body: { username, password },
    });
    if (error) {
      throw error;
    }
    return data;
  },
});

export const updateUserMutationOptions = mutationOptions({
  mutationFn: async ({
    id,
    nickname,
  }: {
    id: string;
    nickname?: string;
  }) => {
    const { data, error } = await userControllerUpdate({
      path: { id: String(id) },
      body: { nickname },
    });
    if (error) {
      throw error;
    }
    return data;
  },
});
