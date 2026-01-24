import { Bubble, MessageBox, MessageRole } from "@/src/components/chat";
import BaseLayout from "@/src/components/layout/BaseLayout";
import { askPastor } from "@/src/features/pastor/ask-sermon";
import { SourceDto } from "@/src/api";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { FlatList, Modal, Pressable, ScrollView } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { TalkScreenProps } from "./navigation-types";
import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import Button from "@/src/components/ui/Button";
import { StyleSheet } from "react-native-unistyles";

interface Message {
  id: string;
  text: string;
  role: MessageRole;
  sources?: SourceDto[];
}

export default function TalkScreen({ navigation, route }: TalkScreenProps) {
  const { pastorId } = route.params;
  const { mutate: askSermonMutation, isPending } = useMutation({
    mutationFn: (question: string) => askPastor(pastorId, question),
  })

  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", text: "안녕하세요! 무엇을 도와드릴까요?", role: "receiver" },
  ]);
  const [selectedSource, setSelectedSource] = useState<SourceDto | null>(null);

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
          sources: data?.sources,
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

  const handleSourcePress = useCallback((source: SourceDto) => {
    setSelectedSource(source);
  }, []);

  const handleNavigateToSermon = useCallback(() => {
    if (selectedSource?.sermonId) {
      setSelectedSource(null);
      navigation.navigate("sermonDetail", { sermonId: selectedSource.sermonId });
    }
  }, [selectedSource, navigation]);

  const renderMessage = useCallback(
    ({ item }: { item: Message }) => (
      <Bubble 
        text={item.text} 
        role={item.role} 
        sources={item.sources}
        onSourcePress={handleSourcePress}
      />
    ),
    [handleSourcePress]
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

      <Modal
        visible={selectedSource !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedSource(null)}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => setSelectedSource(null)}
        >
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <ScrollView style={styles.modalScrollView}>
              <Text style={styles.modalTitle}>
                {selectedSource?.sermonTitle || "출처"}
              </Text>
              {selectedSource?.sermonId && (
                <Text style={styles.modalSubtitle}>
                  설교 ID: {selectedSource.sermonId}
                </Text>
              )}
              <Box style={styles.modalTextContainer}>
                <Text style={styles.modalText}>{selectedSource?.text}</Text>
              </Box>
              {selectedSource?.sermonId && (
                <Button 
                  style={styles.navigateButton}
                  onPress={handleNavigateToSermon}
                >
                  <Button.Text>설교 상세 보기</Button.Text>
                </Button>
              )}
              <Button 
                style={styles.closeButton}
                onPress={() => setSelectedSource(null)}
              >
                <Button.Text>닫기</Button.Text>
              </Button>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </BaseLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
    padding: theme.gap(2),
  },
  modalScrollView: {
    maxHeight: "100%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: theme.gap(1),
    color: theme.colors.text,
  },
  modalSubtitle: {
    fontSize: 14,
    color: theme.colors.text,
    opacity: 0.7,
    marginBottom: theme.gap(2),
  },
  modalTextContainer: {
    backgroundColor: theme.colors.dimmed,
    borderRadius: 12,
    padding: theme.gap(2),
    marginBottom: theme.gap(2),
  },
  modalText: {
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors.text,
  },
  navigateButton: {
    marginBottom: theme.gap(1),
    backgroundColor: theme.colors.success,
  },
  closeButton: {
    backgroundColor: theme.colors.dimmed,
  },
}));
