import { cn } from "@/lib/utils";

interface ChatMessageProps {
  role: "sender" | "receiver";
  content: string;
  sources?: {
    text: string;
    reference: string;
  }[];
}

const ChatMessageItem = ({ role, content, sources }: ChatMessageProps) => {
  return (
    <div
      role="message"
      className={cn(role === "sender" ? "justify-end" : "justify-start")}
    >
      <div
        role="message-content"
        className={cn(role === "sender" ? "ml-auto" : "mr-auto")}
      >
        <p
          role="message-text"
          className={cn(role === "sender" ? "text-right" : "text-left")}
        >
          {content}
        </p>
      </div>
      {sources && sources.length > 0 && (
        <div role="message-sources" className="mt-2 text-sm text-gray-500">
          {sources.map((source, index) => (
            <div key={index}>
              <p>{source.text}</p>
              <p>{source.reference}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatMessageItem;
