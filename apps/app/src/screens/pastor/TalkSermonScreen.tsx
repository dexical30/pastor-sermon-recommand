import { Bubble, MessageBox, MessageRole } from "@/src/components/chat";
import BaseLayout from "@/src/components/layout/BaseLayout";
import { askSermon } from "@/src/features/pastor/ask-sermon";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { FlatList } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { TalkSermonScreenProps } from "./navigation-types";

interface Message {
  id: string;
  text: string;
  role: MessageRole;
}

export default function TalkSermonScreen({ navigation, route }: TalkSermonScreenProps) {
  const { sermonId } = route.params;
  const { mutate: askSermonMutation, isPending } = useMutation({
    mutationFn: (question: string) => askSermon(sermonId, question),
  })

  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", text: "안녕하세요! 무엇을 도와드릴까요?", role: "receiver" },
  ]);

  const handleSend = useCallback(() => {
    if (!inputText.trim() || isPending) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      role: "sender",
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText("");

    askSermonMutation(inputText.trim(), {
      onSuccess: (data) => {
        setMessages((prev) => [...prev, {
          id: Date.now().toString(),
          text: data?.answer || "답변을 생성할 수 없습니다.",
          role: "receiver",
        }]);
      },
      onError: (error) => {
        setMessages((prev) => [...prev, {
          id: Date.now().toString(),
          text: error.message || "오류가 발생했습니다.",
          role: "receiver",
        }]);
      },
    });

    },
    [inputText, isPending, askSermonMutation]
  );

  const renderMessage = useCallback(
    ({ item }: { item: Message }) => <Bubble text={item.text} role={item.role} />,
    []
  );

  const keyExtractor = useCallback((item: Message) => item.id, []);

  return (
    <BaseLayout>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={100}
      >
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={keyExtractor}
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
        />
        <MessageBox
          value={inputText}
          onChangeText={setInputText}
          onSend={handleSend}
        />
      </KeyboardAvoidingView>
    </BaseLayout>
  );
}
