import { Bubble, MessageBox, MessageRole } from "@/src/components/chat";
import BaseLayout from "@/src/components/layout/BaseLayout";
import { useCallback, useState } from "react";
import { FlatList } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { TalkScreenProps } from "./navigation-types";

interface Message {
  id: string;
  text: string;
  role: MessageRole;
}

export default function TalkScreen({ navigation }: TalkScreenProps) {
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", text: "안녕하세요! 무엇을 도와드릴까요?", role: "receiver" },
  ]);

  const handleSend = useCallback(() => {
    if (!inputText.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      role: "sender",
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText("");

    // 시뮬레이션: receiver 응답
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: `"${inputText.trim()}"라고 말씀하셨군요.`,
          role: "receiver",
        },
      ]);
    }, 1000);
  }, [inputText]);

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
