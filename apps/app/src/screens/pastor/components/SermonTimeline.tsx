import { SermonTimelineItem } from "@/src/api";
import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import { querySermonTimelineOptions } from "@/src/features/sermon/qeury";
import { useQuery } from "@tanstack/react-query";
import { FlatList, FlatListProps } from "react-native";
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
    />
  )
}

const TimelineItem = ({ item }: { item: SermonTimelineItem }) => {
  return (
    <Box style={itemStyles.container}>
      <Box direction="row" gap={1}>
        <Text style={itemStyles.time}>{formatDuration(item.startAt)}</Text>
        <Text style={itemStyles.timeSeparator}>-</Text>
        <Text style={itemStyles.time}>{formatDuration(item.endAt)}</Text>
      </Box>
      <Text style={itemStyles.text}>{item.text}</Text>
    </Box>
  )
}

const formatDuration = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return `${hours}:${minutes}:${seconds}`;
}

export default SermonTimeline;


const itemStyles = StyleSheet.create((theme) => ({
  container: {
    padding: theme.gap(1),
    borderRadius: theme.gap(1),
    borderWidth: 1,
    borderColor: theme.colors.dimmed,
  },
  time: {
    fontSize: theme.text.caption,
    color: theme.colors.text,
  },
  timeSeparator: {
    fontSize: theme.text.caption,
    color: theme.colors.text,
    marginHorizontal: theme.gap(1),
  },
  text: {
    fontSize: theme.text.body,
    color: theme.colors.text,
  },
}));