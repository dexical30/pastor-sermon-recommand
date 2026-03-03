"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useActionState, useState } from "react";
import { sendMessage } from "../_api/send-message";
import { ChatMessage } from "../_types/types";
import ChatMessageItem from "./ChatMessageItem";

interface ChatProps extends React.HTMLAttributes<HTMLDivElement> {
  messages: ChatMessage[];
  chatRoomId: number;
}

const Chat = ({ messages, chatRoomId, ...props }: ChatProps) => {
  const [message, setMessage] = useState("");

  const [, action] = useActionState(sendMessage, {
    error: null,
  } as { error: string | null });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");
    const formData = new FormData(e.target as HTMLFormElement);
    action(formData);
  };

  return (
    <div {...props}>
      <section role="chat">
        <div role="messages">
          {messages.map((message) => (
            <ChatMessageItem
              key={message.id}
              role={message.role}
              content={message.content}
              sources={message.sources}
            />
          ))}
        </div>
      </section>
      <form className="flex gap-2" onSubmit={handleSubmit} method="POST">
        <Input
          name="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <Input name="chatRoomId" value={chatRoomId} readOnly hidden />
        <Button type="submit">Send</Button>
      </form>
    </div>
  );
};

export default Chat;
