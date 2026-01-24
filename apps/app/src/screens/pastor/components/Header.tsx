import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import { queryPastorDetailOptions } from "@/src/features/pastor/pastor-detail";
import { querySermonDetailOptions } from "@/src/features/sermon/qeury";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

// TalkScreen용 헤더 (목사님)
export function TalkPastorHeader({ route }: NativeStackHeaderProps) {
  const { pastorId } = route.params as { pastorId: number };
  
  const { data: pastor } = useQuery({
    ...queryPastorDetailOptions(pastorId),
  });

  const pastorData = pastor?.data;

  return (
    <View style={styles.header}>
      <LinearGradient
        colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.6)']}
        style={styles.headerGradient}
      />
      <View style={styles.headerContent}>
        {pastorData?.thumbnail && (
          <Image
            source={{ uri: pastorData.thumbnail }}
            style={styles.headerImage}
            contentFit="cover"
          />
        )}
        <Box style={styles.headerText}>
          <Text style={styles.headerTitle}>
            {pastorData?.name || "목사님"}과의 대화
          </Text>
          <Text style={styles.headerSubtitle}>
            설교에 대해 궁금한 점을 물어보세요
          </Text>
        </Box>
      </View>
    </View>
  );
}

// TalkSermonScreen용 헤더 (설교)
export function TalkSermonHeader({ route }: NativeStackHeaderProps) {
  const { sermonId } = route.params as { sermonId: number };
  
  const { data: sermon } = useQuery({
    ...querySermonDetailOptions(sermonId),
  });

  const sermonData = sermon?.data;

  return (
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
            {sermonData?.title || "설교"}와의 대화
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            설교 내용에 대해 궁금한 점을 물어보세요
          </Text>
        </Box>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  header: {
    width: '100%',
    height: 180,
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
  headerImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginRight: theme.gap(2),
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
    fontSize: theme.text.title,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: theme.gap(0.5),
    lineHeight: 28,
  },
  headerSubtitle: {
    fontSize: theme.text.caption,
    color: 'rgba(255, 255, 255, 0.8)',
  },
}));
