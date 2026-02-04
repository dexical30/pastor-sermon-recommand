import { SourceDto } from "@packages/api";
import { Bubble, MessageBox, MessageRole } from "@/src/components/chat";
import BaseLayout from "@/src/components/layout/BaseLayout";
import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import Button from "@/src/components/ui/Button";
import { askSermon } from "@/src/features/pastor/ask-sermon";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { FlatList, Modal, Pressable, ScrollView, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { StyleSheet } from "react-native-unistyles";
import { TalkSermonScreenProps } from "./navigation-types";

interface Message {
  id: string;
  text: string;
  role: MessageRole;
  sources?: SourceDto[];
}

export default function TalkSermonScreen({ navigation, route }: TalkSermonScreenProps) {
  const { sermonId } = route.params;

  const { mutate: askSermonMutation, isPending } = useMutation({
    mutationFn: (question: string) => askSermon(sermonId, question),
  })

  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: "1", 
      text: "안녕하세요! 이 설교에 대해 궁금한 점이 있으시면 언제든지 물어보세요.", 
      role: "receiver" 
    },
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
        style={styles.keyboardView}
        behavior="padding"
        keyboardVerticalOffset={100}
      >
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={keyExtractor}
          style={styles.messageList}
          contentContainerStyle={styles.messageListContent}
          showsVerticalScrollIndicator={false}
        />
        <MessageBox
          value={inputText}
          onChangeText={setInputText}
          onSend={handleSend}
          disabled={isPending}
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
            <View style={styles.modalHeader}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>
                {selectedSource?.sermonTitle || "출처"}
              </Text>
              {selectedSource?.sermonId && (
                <Text style={styles.modalSubtitle}>
                  설교 #{selectedSource.sermonId}
                </Text>
              )}
            </View>
            <ScrollView 
              style={styles.modalScrollView}
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              <Box style={styles.modalTextContainer}>
                <Text style={styles.modalText} selectable>
                  {selectedSource?.text}
                </Text>
              </Box>
              {selectedSource?.sermonId && (
                <Button 
                  variant="primary"
                  size="medium"
                  fullWidth
                  style={styles.navigateButton}
                  onPress={handleNavigateToSermon}
                >
                  <Button.Text>설교 상세 보기</Button.Text>
                </Button>
              )}
            </ScrollView>
            <View style={styles.modalFooter}>
              <Button 
                variant="outline"
                size="medium"
                fullWidth
                style={styles.closeButton}
                onPress={() => setSelectedSource(null)}
              >
                <Button.Text>닫기</Button.Text>
              </Button>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </BaseLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  keyboardView: {
    flex: 1,
  },
  messageList: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  messageListContent: {
    paddingVertical: theme.gap(2),
    paddingBottom: theme.gap(4),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
    flex: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 16,
  },
  modalHeader: {
    paddingHorizontal: theme.gap(3),
    paddingTop: theme.gap(2),
    paddingBottom: theme.gap(2),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.dimmed,
    alignItems: 'center',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: theme.colors.dimmed,
    borderRadius: 2,
    marginBottom: theme.gap(2),
  },
  modalTitle: {
    fontSize: theme.text.title,
    fontWeight: "700",
    marginBottom: theme.gap(0.5),
    color: theme.colors.text,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: theme.text.caption,
    color: theme.colors.text,
    opacity: 0.6,
    textAlign: 'center',
  },
  modalScrollView: {
    flex: 1,
    maxHeight: '100%',
  },
  modalScrollContent: {
    padding: theme.gap(3),
    paddingBottom: theme.gap(4),
    flexGrow: 1,
  },
  modalTextContainer: {
    backgroundColor: theme.colors.dimmed,
    borderRadius: 16,
    padding: theme.gap(3),
    marginBottom: theme.gap(3),
    minHeight: 100,
  },
  modalText: {
    fontSize: theme.text.body,
    lineHeight: 24,
    color: theme.colors.text,
    flexShrink: 1,
  },
  modalFooter: {
    paddingHorizontal: theme.gap(3),
    paddingBottom: theme.gap(3),
    borderTopWidth: 1,
    borderTopColor: theme.colors.dimmed,
    paddingTop: theme.gap(2),
  },
  navigateButton: {
    marginBottom: theme.gap(1.5),
  },
  closeButton: {
    backgroundColor: theme.colors.dimmed,
  },
}));
