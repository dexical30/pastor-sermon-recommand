import { client } from "@/api/client";
import type { BaseUserDto } from "@packages/api/types.gen";
import { mutationOptions } from "@tanstack/react-query";

export type AdminCreateUserInput = {
  username: string;
  password: string;
  nickname?: string;
  role?: string;
};

export type AdminUpdateUserInput = {
  id: number;
  nickname?: string;
  role?: string;
};

export const createAdminUserMutationOptions = mutationOptions({
  mutationFn: async (payload: AdminCreateUserInput) => {
    const { data, error } = await client.post<BaseUserDto>({
      url: "/api/v1/admin/user",
      body: payload,
      security: [{ scheme: "bearer", type: "http" }],
      headers: { "Content-Type": "application/json" },
    });

    if (error) {
      throw error;
    }

    return data;
  },
});

export const updateAdminUserMutationOptions = mutationOptions({
  mutationFn: async ({ id, ...payload }: AdminUpdateUserInput) => {
    const { data, error } = await client.patch<BaseUserDto>({
      url: `/api/v1/admin/user/${id}`,
      body: payload,
      security: [{ scheme: "bearer", type: "http" }],
      headers: { "Content-Type": "application/json" },
    });

    if (error) {
      throw error;
    }

    return data;
  },
});

export const deleteAdminUserMutationOptions = mutationOptions({
  mutationFn: async (id: number) => {
    const { error } = await client.delete<void>({
      url: `/api/v1/admin/user/${id}`,
      security: [{ scheme: "bearer", type: "http" }],
    });

    if (error) {
      throw error;
    }
  },
});

export const updateMyProfileMutationOptions = mutationOptions({
  mutationFn: async ({ nickname }: { nickname: string }) => {
    const { data, error } = await client.patch<BaseUserDto>({
      url: "/api/v1/user/update",
      body: { nickname },
      security: [{ scheme: "bearer", type: "http" }],
      headers: { "Content-Type": "application/json" },
    });

    if (error) {
      throw error;
    }

    return data;
  },
});
