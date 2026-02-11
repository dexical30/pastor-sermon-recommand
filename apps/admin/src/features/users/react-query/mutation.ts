import {
  adminUserControllerCreate,
  adminUserControllerRemove,
  adminUserControllerUpdate,
  userControllerUpdateMe,
} from "@packages/api/sdk.gen";
import { mutationOptions } from "@tanstack/react-query";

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

export const createAdminUserMutationOptions = mutationOptions({
  mutationFn: async (payload: AdminCreateUserInput) => {
    const { data, error } = await adminUserControllerCreate({
      body: payload,
    });

    if (error) {
      throw error;
    }

    return data;
  },
});

export const updateAdminUserMutationOptions = mutationOptions({
  mutationFn: async ({ id, ...payload }: AdminUpdateUserInput) => {
    const { data, error } = await adminUserControllerUpdate({
      path: { id },
      body: payload,
    });

    if (error) {
      throw error;
    }

    return data;
  },
});

export const deleteAdminUserMutationOptions = mutationOptions({
  mutationFn: async (id: number) => {
    const { error } = await adminUserControllerRemove({
      path: { id },
    });

    if (error) {
      throw error;
    }
  },
});

export const updateMyProfileMutationOptions = mutationOptions({
  mutationFn: async ({ nickname }: { nickname: string }) => {
    const { data, error } = await userControllerUpdateMe({
      body: { nickname },
    });

    if (error) {
      throw error;
    }

    return data;
  },
});
