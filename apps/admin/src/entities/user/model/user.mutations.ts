import {
  adminUserControllerCreate,
  adminUserControllerRemove,
  adminUserControllerUpdate,
  userControllerUpdateMe,
} from "@packages/api/sdk.gen";
import { mutationOptions } from "@tanstack/react-query";
import type {
  AdminCreateUserInput,
  AdminUpdateUserInput,
} from "./user.types";

const mutations = {
  createAdmin: () =>
    mutationOptions({
      mutationFn: async (payload: AdminCreateUserInput) => {
        const { data, error } = await adminUserControllerCreate({
          body: payload,
        });

        if (error) {
          throw error;
        }

        return data;
      },
    }),
  updateAdmin: () =>
    mutationOptions({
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
    }),
  removeAdmin: () =>
    mutationOptions({
      mutationFn: async (id: number) => {
        const { error } = await adminUserControllerRemove({
          path: { id },
        });

        if (error) {
          throw error;
        }
      },
    }),
  updateMe: () =>
    mutationOptions({
      mutationFn: async ({ nickname }: { nickname: string }) => {
        const { data, error } = await userControllerUpdateMe({
          body: { nickname },
        });

        if (error) {
          throw error;
        }

        return data;
      },
    }),
};

export default mutations;
