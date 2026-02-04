import { SermonTimelineItem } from "@packages/api";
import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import { querySermonTimelineOptions } from "@/src/features/sermon/qeury";
import { useQuery } from "@tanstack/react-query";
import { FlatList, FlatListProps, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

interface SermonTimelineProps extends Omit<FlatListProps<SermonTimelineItem>, "data" | "renderItem" | "keyExtractor"> {
  sermonId: number
}

const SermonTimeline = ({ sermonId, ...props }: SermonTimelineProps) => {


  const { data: sermon } = useQuery({
    ...querySermonTimelineOptions(sermonId),
  });

  

  return (
    <FlatList
      {...props}
      data={sermon?.data?.items}
      renderItem={({ item }) => <TimelineItem item={item} />}
      keyExtractor={(item) => item.startAt.toString()}
      contentContainerStyle={listStyles.listContent}
    />
  )
}

const TimelineItem = ({ item }: { item: SermonTimelineItem }) => {
  return (
    <Box style={itemStyles.container}>
      <View style={itemStyles.timeContainer}>
        <View style={itemStyles.timeBadge}>
          <Text style={itemStyles.time}>{formatDuration(item.startAt)}</Text>
          <Text style={itemStyles.timeSeparator}> → </Text>
          <Text style={itemStyles.time}>{formatDuration(item.endAt)}</Text>
        </View>
      </View>
      <Box style={itemStyles.textContainer}>
        <Text style={itemStyles.text}>{item.text}</Text>
      </Box>
    </Box>
  )
}

const formatDuration = (ms: number) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

const listStyles = StyleSheet.create((theme) => ({
  listContent: {
    gap: theme.gap(2),
  },
}));

export default SermonTimeline;


const itemStyles = StyleSheet.create((theme) => ({
  container: {
    padding: theme.gap(3),
    borderRadius: 16,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.dimmed,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  timeContainer: {
    marginBottom: theme.gap(1.5),
  },
  timeBadge: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.dimmed,
    paddingVertical: theme.gap(0.75),
    paddingHorizontal: theme.gap(2),
    borderRadius: 12,
    alignItems: 'center',
  },
  time: {
    fontSize: theme.text.caption,
    fontWeight: '600',
    color: theme.colors.text,
    fontVariant: ['tabular-nums'],
  },
  timeSeparator: {
    fontSize: theme.text.caption,
    color: theme.colors.text,
    opacity: 0.5,
    marginHorizontal: theme.gap(0.5),
  },
  textContainer: {
    marginTop: theme.gap(0.5),
  },
  text: {
    fontSize: theme.text.body,
    lineHeight: 24,
    color: theme.colors.text,
  },
}));