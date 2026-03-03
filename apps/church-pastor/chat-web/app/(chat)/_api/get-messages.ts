import prisma from "@/shared/prisma";

export const getMessages = async () => {
  "use server";
  const messages = await prisma.chatMessage.findMany({
    include: {
      ChatMessageSource: true,
    },
  });

  return messages;
};
