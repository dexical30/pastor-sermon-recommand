import BaseLayout from "@/src/components/layout/BaseLayout";
import Box from "@/src/components/ui/Box";
import Button from "@/src/components/ui/Button";
import Text from "@/src/components/ui/Text";
import { querySermonDetailOptions } from "@/src/features/sermon/qeury";
import { SermonDetailScreenProps } from "@/src/screens/pastor/navigation-types";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo, useState } from "react";
import { Dimensions, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";
import { SermonPlayer } from "./components/SermonPlayer";
import SermonSummary from "./components/SermonSummary";
import SermonTimeline from "./components/SermonTimeline";

type TabType = "summary" | "timeline";

interface SermonDetailProps extends SermonDetailScreenProps {}

export default function SermonDetail({ route, navigation }: SermonDetailProps) {
  const { sermonId } = route.params;
  const [activeTab, setActiveTab] = useState<TabType>("summary");

  const { data: sermon } = useQuery({
    ...querySermonDetailOptions(sermonId),
  });

  const sermonData = sermon?.data;

  // 유튜브 비디오 ID 추출 및 임베드 URL 생성
  const videoId = useMemo(() => {
    if (!sermonData?.youtubeUrl) return null;
    
    // 다양한 유튜브 URL 형식 지원
    const url = sermonData.youtubeUrl;
    let videoId = '';
    
    // https://www.youtube.com/watch?v=VIDEO_ID
    // https://youtu.be/VIDEO_ID
    // https://www.youtube.com/embed/VIDEO_ID
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        videoId = match[1];
        break;
      }
    }
    
    if (!videoId) return null;
    
    return videoId;
  }, [sermonData?.youtubeUrl]);

  const handleTalkPress = () => {
    navigation.navigate("talkSermon", { sermonId });
  }

  const screenWidth = Dimensions.get('window').width;
  const videoHeight = (screenWidth * 9) / 16; // 16:9 비율


  return (
    <BaseLayout>

      {/* 유튜브 플레이어 */}
      {videoId && (
        <View style={styles.videoContainer}>
          <SermonPlayer
            videoId={videoId}
            style={[styles.videoPlayer, { height: videoHeight }]}
          />
        </View>
      )}
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        {/* 헤더 섹션 */}
        <View style={styles.header}>
          <LinearGradient
            colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.6)']}
            style={styles.headerGradient}
          />
          <View style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <Text style={styles.headerIconText}>📖</Text>
            </View>
            <Box style={styles.headerText}>
              <Text style={styles.headerTitle} numberOfLines={2}>
                {sermonData?.title || "설교"}
              </Text>
              {sermonData?.description && (
                <Text style={styles.headerSubtitle} numberOfLines={2}>
                  {sermonData.description}
                </Text>
              )}
            </Box>
          </View>
        </View>

        {/* 탭 네비게이션 */}
        <View style={styles.tabContainer}>
          <Pressable
            style={[styles.tab, activeTab === "summary" && styles.tabActive]}
            onPress={() => setActiveTab("summary")}
          >
            <Text style={[styles.tabText, activeTab === "summary" && styles.tabTextActive]}>
              요약
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === "timeline" && styles.tabActive]}
            onPress={() => setActiveTab("timeline")}
          >
            <Text style={[styles.tabText, activeTab === "timeline" && styles.tabTextActive]}>
              타임라인
            </Text>
          </Pressable>
        </View>

        {/* 컨텐츠 섹션 */}
        <View style={styles.contentSection}>
          {activeTab === "summary" ? (
            <SermonSummary sermonId={sermonId} scrollEnabled={false} />
          ) : (
            <SermonTimeline sermonId={sermonId} scrollEnabled={false} />
          )}
        </View>

        {/* 하단 여백 */}
        <SafeAreaView edges={["bottom"]} style={styles.bottomSpacer} />
      </ScrollView>

      {/* 플로팅 버튼 */}
      <Button 
        variant="primary" 
        size="large"
        style={styles.floatingButton} 
        onPress={handleTalkPress}
      >
        <Button.Text>말씀 나눔하기</Button.Text>
      </Button>
    </BaseLayout>
  )
}

const styles = StyleSheet.create((theme) => ({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  videoContainer: {
    width: '100%',
    backgroundColor: '#000',
  },
  videoPlayer: {
    width: '100%',
    backgroundColor: '#000',
  },
  header: {
    width: '100%',
    height: 200,
    position: 'relative',
    backgroundColor: theme.colors.primary,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.gap(3),
    paddingTop: theme.gap(6),
    paddingBottom: theme.gap(3),
    height: '100%',
  },
  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.gap(2),
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  headerIconText: {
    fontSize: 28,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: theme.text.title + 2,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: theme.gap(1),
    lineHeight: 32,
  },
  headerSubtitle: {
    fontSize: theme.text.body,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 22,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.gap(3),
    paddingTop: theme.gap(3),
    paddingBottom: theme.gap(2),
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.dimmed,
  },
  tab: {
    flex: 1,
    paddingVertical: theme.gap(1.5),
    paddingHorizontal: theme.gap(2),
    alignItems: 'center',
    borderRadius: 12,
    marginHorizontal: theme.gap(0.5),
    backgroundColor: 'transparent',
  },
  tabActive: {
    backgroundColor: theme.colors.primary,
  },
  tabText: {
    fontSize: theme.text.body,
    fontWeight: '600',
    color: theme.colors.text,
    opacity: 0.6,
  },
  tabTextActive: {
    color: '#FFFFFF',
    opacity: 1,
  },
  contentSection: {
    paddingHorizontal: theme.gap(3),
    paddingTop: theme.gap(3),
    minHeight: 200,
  },
  bottomSpacer: {
    height: 20,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 40,
    left: '50%',
    transform: [{ translateX: '-50%' }],
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
}));