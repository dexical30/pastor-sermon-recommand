import BaseLayout from "@/src/components/layout/BaseLayout";
import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import { MessageBox } from "@/src/components/chat";
import { chatMutations } from "@/src/entities/chat";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";

interface SearchResult {
  question: string;
  answer: string;
}

const DEFAULT_PASTOR_ID = 1;

export default function AISearchScreen() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const { mutate: askSermon, isPending } = useMutation(chatMutations.askPastor(DEFAULT_PASTOR_ID));

  const onSearch = () => {
    const trimmed = query.trim();
    if (!trimmed || isPending) {
      return;
    }

    askSermon(trimmed, {
      onSuccess: (data) => {
        setResult({
          question: trimmed,
          answer: data?.answer ?? "검색 결과를 찾지 못했습니다.",
        });
      },
      onError: (error) => {
        setResult({
          question: trimmed,
          answer: error.message || "AI 검색 중 오류가 발생했습니다.",
        });
      },
    });

    setQuery("");
  };

  return (
    <BaseLayout>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>AI 서치</Text>
          <Text style={styles.subtitle}>AI에게 설교 내용을 검색해보세요.</Text>
        </View>

        <View style={styles.content}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {result && (
              <Box style={styles.resultCard} gap={1}>
                <Text style={styles.resultTitle}>질문</Text>
                <Text style={styles.resultText}>{result.question}</Text>
                <Text style={styles.resultTitle}>답변</Text>
                <Text style={styles.resultText}>{result.answer}</Text>
              </Box>
            )}
          </ScrollView>
          <MessageBox
            value={query}
            onChangeText={setQuery}
            onSend={onSearch}
            disabled={isPending}
            placeholder="AI 설교 검색어를 입력하세요"
          />
        </View>
      </SafeAreaView>
    </BaseLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  safeArea: {
    flex: 1,
  },
  header: {
    borderBottomColor: theme.colors.dimmed,
    borderBottomWidth: 1,
    paddingHorizontal: theme.gap(3),
    paddingVertical: theme.gap(2),
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.text.title,
    fontWeight: "700",
  },
  subtitle: {
    color: theme.colors.text,
    fontSize: theme.text.caption,
    marginTop: theme.gap(0.5),
    opacity: 0.7,
  },
  content: {
    flex: 1,
    marginHorizontal: -theme.gap(3),
    paddingTop: theme.gap(2),
  },
  scrollContent: {
    gap: theme.gap(2),
    paddingBottom: theme.gap(2),
    paddingHorizontal: theme.gap(3),
  },
  resultCard: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.dimmed,
    borderRadius: 16,
    borderWidth: 1,
    padding: theme.gap(2),
  },
  resultTitle: {
    color: theme.colors.primary,
    fontSize: theme.text.caption,
    fontWeight: "700",
  },
  resultText: {
    color: theme.colors.text,
    fontSize: theme.text.body,
    lineHeight: 22,
  },
}));
