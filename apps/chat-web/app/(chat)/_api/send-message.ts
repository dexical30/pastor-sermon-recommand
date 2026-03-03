"use server";

import prisma from "@/shared/prisma";
import { revalidatePath } from "next/cache";

export type SendMessageState = { error: string | null };

export async function sendMessage(
  _prevState: SendMessageState,
  formData: FormData
): Promise<SendMessageState> {
  const message = formData.get("message") as string;
  const chatRoomId = formData.get("chatRoomId");

  if (!message || !chatRoomId) {
    return { error: "Missing message or chatRoomId" };
  }

  await prisma.chatMessage.create({
    data: {
      content: message,
      role: "USER",
      chatRoomId: Number(chatRoomId),
    },
  });

  revalidatePath("/");
  return { error: null };
}
