export type ChatMessage = {
  id: string;
  role: "sender" | "receiver";
  content: string;
  sources?: {
    text: string;
    reference: string;
  }[];
};
