import BaseLayout from "@/src/components/layout/BaseLayout";
import Box from "@/src/components/ui/Box";
import Button from "@/src/components/ui/Button";
import Text from "@/src/components/ui/Text";
import { sermonQueries } from "@/src/entities/sermon";
import { SermonResponseDto } from "@packages/api/types.gen";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";
import { HomeTabScreenProps } from "./navigation-types";

interface PastorAvatarItem {
  id: number;
  name: string;
  hasNewVideo: boolean;
  isWatched: boolean;
}

interface RecommendedSermon {
  id: number;
  title: string;
  pastorName: string;
  summary: string;
}

const PAGE_SIZE = 10;
const MAX_ITEMS = 50;

const PASTOR_AVATARS: PastorAvatarItem[] = [
  { id: 1, name: "김목사", hasNewVideo: true, isWatched: false },
  { id: 2, name: "박목사", hasNewVideo: false, isWatched: true },
  { id: 3, name: "이목사", hasNewVideo: true, isWatched: false },
  { id: 4, name: "최목사", hasNewVideo: false, isWatched: true },
  { id: 5, name: "정목사", hasNewVideo: false, isWatched: false },
  { id: 6, name: "한목사", hasNewVideo: true, isWatched: false },
  { id: 7, name: "윤목사", hasNewVideo: false, isWatched: true },
];

function createRecommendations(
  start: number,
  count: number
): RecommendedSermon[] {
  return Array.from({ length: count }, (_, index) => {
    const no = start + index + 1;

    return {
      id: no,
      title: `추천 설교 ${no}`,
      pastorName: `${["김", "박", "이", "최", "정", "한", "윤"][no % 7]}목사`,
      summary:
        "은혜와 회복에 대한 메시지를 중심으로 오늘의 삶에 적용할 수 있는 내용을 정리했습니다.",
    };
  });
}

export default function HomeScreen({ navigation }: HomeTabScreenProps<"home">) {
  const [items, setItems] = useState<RecommendedSermon[]>(() =>
    createRecommendations(0, PAGE_SIZE)
  );
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const { data: sermons, isLoading: isLoadingSermons } = useQuery(
    sermonQueries.list(1)
  );

  const hasMore = items.length < MAX_ITEMS;

  const todayVerse = useMemo(
    () => ({
      title: "오늘의 말씀",
      verse: "수고하고 무거운 짐 진 자들아 다 내게로 오라",
      reference: "마태복음 11:28",
    }),
    []
  );

  const onPressPastor = (pastorId: number) => {
    navigation.getParent()?.navigate("detail", { pastorId });
  };

  const onEndReached = () => {
    if (!hasMore || isFetchingMore) {
      return;
    }

    setIsFetchingMore(true);

    setTimeout(() => {
      setItems((prev) => [
        ...prev,
        ...createRecommendations(prev.length, PAGE_SIZE),
      ]);
      setIsFetchingMore(false);
    }, 300);
  };

  const renderSermonItem = ({ item }: { item: SermonResponseDto }) => (
    <Pressable
      style={styles.sermonCard}
      onPress={() =>
        navigation.getParent()?.navigate("sermonDetail", { sermonId: item.id })
      }
    >
      <Text style={styles.sermonTitle}>{item.title}</Text>
      <Text style={styles.sermonPastor}>{item.pastor?.name}</Text>
      <Text style={styles.sermonSummary} numberOfLines={2}>
        {item.description}
      </Text>
    </Pressable>
  );

  const keyExtractor = (item: SermonResponseDto) => `${item.id}`;

  return (
    <BaseLayout>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <FlatList
          data={sermons?.items ?? []}
          keyExtractor={keyExtractor}
          renderItem={renderSermonItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.35}
          onEndReached={onEndReached}
          ListHeaderComponent={
            <View style={styles.headerContent}>
              <Box style={styles.verseCard} gap={0.75}>
                <Text style={styles.sectionTitle}>{todayVerse.title}</Text>
                <Text style={styles.verseText}>{todayVerse.verse}</Text>
                <Text style={styles.verseReference}>
                  {todayVerse.reference}
                </Text>
              </Box>

              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>목사님 목록</Text>
                <Button variant="secondary" size="small">
                  <Button.Text>더보기</Button.Text>
                </Button>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.avatarRow}
              >
                {PASTOR_AVATARS.map((pastor) => {
                  const borderColor = pastor.hasNewVideo
                    ? "#ef4444"
                    : pastor.isWatched
                      ? "#d1d5db"
                      : "#4f46e5";

                  return (
                    <Pressable
                      key={pastor.id}
                      style={styles.avatarItem}
                      onPress={() => onPressPastor(pastor.id)}
                    >
                      <View style={[styles.avatarCircle, { borderColor }]}>
                        <Text style={styles.avatarText}>
                          {pastor.name.charAt(0)}
                        </Text>
                      </View>
                      <Text style={styles.avatarName} numberOfLines={1}>
                        {pastor.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Text style={styles.sectionTitle}>추천 설교리스트</Text>
            </View>
          }
          ListFooterComponent={
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {isFetchingMore
                  ? "불러오는 중..."
                  : hasMore
                    ? ""
                    : "모든 설교를 불러왔습니다."}
              </Text>
            </View>
          }
        />
      </SafeAreaView>
    </BaseLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  safeArea: {
    flex: 1,
  },
  listContent: {
    gap: theme.gap(1.25),
    paddingBottom: theme.gap(3),
    paddingHorizontal: theme.gap(3),
    paddingTop: theme.gap(2),
  },
  headerContent: {
    gap: theme.gap(2),
    marginBottom: theme.gap(1),
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.text.body,
    fontWeight: "700",
  },
  verseCard: {
    backgroundColor: "#eef2ff",
    borderColor: "#c7d2fe",
    borderRadius: 16,
    borderWidth: 1,
    padding: theme.gap(2),
  },
  verseText: {
    color: "#312e81",
    fontSize: theme.text.body,
    fontWeight: "700",
    lineHeight: 24,
  },
  verseReference: {
    color: "#4338ca",
    fontSize: theme.text.caption,
    fontWeight: "600",
  },
  sectionHeaderRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  avatarRow: {
    gap: theme.gap(1.5),
    paddingBottom: theme.gap(1),
  },
  avatarItem: {
    alignItems: "center",
    gap: theme.gap(0.5),
    width: 64,
  },
  avatarCircle: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 28,
    borderWidth: 3,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  avatarText: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "700",
  },
  avatarName: {
    color: theme.colors.text,
    fontSize: 11,
    textAlign: "center",
  },
  sermonCard: {
    backgroundColor: "#ffffff",
    borderColor: theme.colors.dimmed,
    borderRadius: 14,
    borderWidth: 1,
    gap: theme.gap(0.5),
    padding: theme.gap(1.5),
  },
  sermonTitle: {
    color: theme.colors.text,
    fontSize: theme.text.body,
    fontWeight: "700",
  },
  sermonPastor: {
    color: "#4b5563",
    fontSize: theme.text.caption,
    fontWeight: "600",
  },
  sermonSummary: {
    color: "#6b7280",
    fontSize: 13,
    lineHeight: 20,
  },
  footer: {
    alignItems: "center",
    paddingTop: theme.gap(1.5),
  },
  footerText: {
    color: "#6b7280",
    fontSize: theme.text.caption,
  },
}));
