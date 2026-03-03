import { getMessages } from "./_api/get-messages";
import Chat from "./_components/Chat";

export default async function Page() {
  const messages = await getMessages();

  return (
    <div className="flex flex-col h-screen">
      <Chat
        messages={messages.map((message) => ({
          id: message.id,
          role: message.role,
          content: message.content,
          sources: message.ChatMessageSource.map((source) => ({
            text: source.source,
            reference: source.sourceId,
          })),
        }))}
        className="flex-1"
        chatRoomId={2}
      />
    </div>
  );
}
