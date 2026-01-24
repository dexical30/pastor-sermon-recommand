import BaseLayout from "@/src/components/layout/BaseLayout";
import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import { useQuery } from "@tanstack/react-query";

import { SermonResponseDto } from "@/src/api";
import { queryPastorDetailOptions } from "@/src/features/pastor/pastor-detail";
import { DetailScreenProps } from "@/src/screens/pastor/navigation-types";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { ScrollView, View } from "react-native";

import Button from "@/src/components/ui/Button";
import { StyleSheet } from "react-native-unistyles";
import SermonList from "./components/SermonList";

export default function DetailScreen({ route, navigation }: DetailScreenProps) {
  const { pastorId } = route.params;

  const { data: pastor } = useQuery({
    ...queryPastorDetailOptions(pastorId),
  });

  const handleSermonPress = (sermon: SermonResponseDto) => {
    navigation.navigate("sermonDetail", { sermonId: sermon.id });
  }

  const handleTalkPress = () => {
    navigation.navigate("talk", { pastorId });
  }

  const pastorData = pastor?.data;

  return (
    <BaseLayout>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 헤더 배너 이미지 */}
        <View style={styles.headerContainer}>
          <Image 
            source={pastorData?.thumbnail ? { uri: pastorData.thumbnail } : require("@/assets/mock/sample-banner.png")} 
            style={styles.headerImage}
            contentFit="cover"
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
            style={styles.headerGradient}
          />
        </View>

        {/* 목사님 프로필 섹션 */}
        <Box style={styles.profileSection}>
          <View style={styles.profileCard}>
            {/* 프로필 이미지 */}
            <View style={styles.profileImageContainer}>
              <Image
                source={pastorData?.thumbnail ? { uri: pastorData.thumbnail } : require("@/assets/mock/sample-banner.png")}
                style={styles.profileImage}
                contentFit="cover"
              />
              <View style={styles.profileImageBorder} />
            </View>

            {/* 목사님 정보 */}
            <Box style={styles.profileInfo} gap={1}>
              <Text style={styles.pastorName}>{pastorData?.name || "목사님"}</Text>
              {pastorData?.description && (
                <Text style={styles.pastorDescription}>{pastorData.description}</Text>
              )}
            </Box>
          </View>
        </Box>

        {/* 설교 목록 섹션 */}
        <Box style={styles.sermonSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>설교 목록</Text>
            <View style={styles.sectionTitleUnderline} />
          </View>
          <SermonList 
            pastorId={pastorId} 
            scrollEnabled={false} 
            onItemPress={handleSermonPress}
            contentContainerStyle={styles.sermonListContent}
          />
        </Box>

        {/* 하단 여백 (플로팅 버튼 공간) */}
        <View style={styles.bottomSpacer} />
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
  );
}

const styles = StyleSheet.create((theme) => ({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.gap(12),
  },
  headerContainer: {
    width: '100%',
    height: 280,
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  headerGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  profileSection: {
    marginTop: -60,
    paddingHorizontal: theme.gap(3),
    zIndex: 1,
  },
  profileCard: {
    backgroundColor: theme.colors.background,
    borderRadius: 24,
    padding: theme.gap(3),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    alignItems: 'center',
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: theme.gap(2),
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: theme.colors.background,
  },
  profileImageBorder: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 64,
    borderWidth: 3,
    borderColor: theme.colors.primary,
    opacity: 0.3,
  },
  profileInfo: {
    alignItems: 'center',
    width: '100%',
  },
  pastorName: {
    fontSize: theme.text.title + 4,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.gap(0.5),
  },
  pastorDescription: {
    fontSize: theme.text.body,
    color: theme.colors.text,
    textAlign: 'center',
    lineHeight: 24,
    opacity: 0.8,
    paddingHorizontal: theme.gap(2),
  },
  sermonSection: {
    marginTop: theme.gap(4),
    paddingHorizontal: theme.gap(3),
  },
  sectionHeader: {
    marginBottom: theme.gap(3),
    alignItems: 'center',
    position: 'relative',
  },
  sectionTitle: {
    fontSize: theme.text.title,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.gap(1),
  },
  sectionTitleUnderline: {
    position: 'absolute',
    bottom: -4,
    left: '20%',
    right: '20%',
    height: 3,
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
  },
  sermonListContent: {
    gap: theme.gap(2),
  },
  bottomSpacer: {
    height: 100,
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