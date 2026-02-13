import BaseLayout from "@/src/components/layout/BaseLayout";
import Box from "@/src/components/ui/Box";
import Button from "@/src/components/ui/Button";
import Text from "@/src/components/ui/Text";
import { MessageBox } from "@/src/components/chat";
import { chatMutations } from "@/src/entities/chat";
import { clearAccessToken } from "@shared/auth/storage";
import { useMutation } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";
import type { UserScreenProps } from "./navigation-types";
import SermonList from "./components/SermonList";

type UserTab = "sermons" | "aiSearch" | "userInfo";

interface SearchResult {
  question: string;
  answer: string;
}

const TABS: { key: UserTab; label: string }[] = [
  { key: "sermons", label: "설교목록" },
  { key: "aiSearch", label: "AI서치" },
  { key: "userInfo", label: "유저정보" },
];

export default function UserScreen({ navigation, route }: UserScreenProps) {
  const { pastorId } = route.params;
  const [selectedTab, setSelectedTab] = useState<UserTab>("sermons");
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);

  const { mutate: askSermon, isPending } = useMutation(chatMutations.askPastor(pastorId));

  const onPressSermon = (sermonId: number) => {
    navigation.navigate("sermonDetail", { sermonId });
  };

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

  const onLogout = async () => {
    await clearAccessToken();
    navigation.getParent()?.reset({
      index: 0,
      routes: [{ name: "auth", params: { screen: "login" } }],
    });
  };

  const activeTabLabel = useMemo(
    () => TABS.find((tab) => tab.key === selectedTab)?.label,
    [selectedTab]
  );

  return (
    <BaseLayout>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>유저 페이지</Text>
          <Text style={styles.subtitle}>{activeTabLabel}</Text>
        </View>

        <View style={styles.content}>
          {selectedTab === "sermons" && (
            <SermonList
              pastorId={pastorId}
              onItemPress={(sermon) => onPressSermon(sermon.id)}
              contentContainerStyle={styles.sermonListContent}
            />
          )}

          {selectedTab === "aiSearch" && (
            <View style={styles.aiSearchContainer}>
              <ScrollView contentContainerStyle={styles.aiSearchContent}>
                <Text style={styles.aiGuideText}>AI에게 설교 내용을 검색해보세요.</Text>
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
          )}

          {selectedTab === "userInfo" && (
            <View style={styles.userInfoContainer}>
              <View style={styles.userInfoButtons}>
                <Button variant="secondary" size="large" fullWidth>
                  <Button.Text>본인정보</Button.Text>
                </Button>
                <Button variant="secondary" size="large" fullWidth>
                  <Button.Text>설정</Button.Text>
                </Button>
              </View>
              <Button variant="danger" size="large" fullWidth onPress={onLogout}>
                <Button.Text>로그아웃</Button.Text>
              </Button>
            </View>
          )}
        </View>
      </SafeAreaView>

      <SafeAreaView edges={["bottom"]} style={styles.tabBarSafeArea}>
        <View style={styles.tabBar}>
          {TABS.map((tab) => {
            const isActive = selectedTab === tab.key;

            return (
              <Pressable
                key={tab.key}
                style={[styles.tabItem, isActive && styles.activeTabItem]}
                onPress={() => setSelectedTab(tab.key)}
              >
                <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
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
    paddingHorizontal: theme.gap(3),
    paddingVertical: theme.gap(2),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.dimmed,
  },
  title: {
    fontSize: theme.text.title,
    fontWeight: "700",
    color: theme.colors.text,
  },
  subtitle: {
    marginTop: theme.gap(0.5),
    fontSize: theme.text.caption,
    color: theme.colors.text,
    opacity: 0.7,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.gap(3),
    paddingTop: theme.gap(2),
  },
  sermonListContent: {
    paddingBottom: theme.gap(2),
  },
  aiSearchContainer: {
    flex: 1,
    marginHorizontal: -theme.gap(3),
  },
  aiSearchContent: {
    paddingHorizontal: theme.gap(3),
    paddingBottom: theme.gap(2),
    gap: theme.gap(2),
  },
  aiGuideText: {
    fontSize: theme.text.body,
    color: theme.colors.text,
    opacity: 0.8,
  },
  resultCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.dimmed,
    backgroundColor: theme.colors.background,
    padding: theme.gap(2),
  },
  resultTitle: {
    fontSize: theme.text.caption,
    fontWeight: "700",
    color: theme.colors.primary,
  },
  resultText: {
    fontSize: theme.text.body,
    color: theme.colors.text,
    lineHeight: 22,
  },
  userInfoContainer: {
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: theme.gap(2),
  },
  userInfoButtons: {
    gap: theme.gap(1.5),
  },
  tabBarSafeArea: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.dimmed,
    backgroundColor: theme.colors.background,
  },
  tabBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.gap(2),
    paddingVertical: theme.gap(1),
    gap: theme.gap(1),
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingVertical: theme.gap(1.25),
    backgroundColor: theme.colors.dimmed,
  },
  activeTabItem: {
    backgroundColor: theme.colors.primary,
  },
  tabText: {
    fontSize: theme.text.caption,
    fontWeight: "600",
    color: theme.colors.text,
  },
  activeTabText: {
    color: "#fff",
  },
}));
