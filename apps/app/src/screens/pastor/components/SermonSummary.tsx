


import { SummaryDto } from "@/src/api";
import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import { querySermonSummaryOptions } from "@/src/features/sermon/qeury";
import { useQuery } from "@tanstack/react-query";
import { FlatList, FlatListProps } from "react-native";
import { StyleSheet } from "react-native-unistyles";

interface SermonSummaryProps extends Omit<FlatListProps<SummaryDto>, "data" | "renderItem" | "keyExtractor"> {
  sermonId: number
}

const SermonSummary = ({ sermonId, ...props }: SermonSummaryProps) => {


  const { data: summaries } = useQuery({
    ...querySermonSummaryOptions(sermonId),
  });

  

  return (
    <FlatList
      {...props}
      data={summaries?.data?.items || []}
      renderItem={({ item }) => <SummaryItem item={item} />}
      keyExtractor={(item) => item.id.toString()}
    />
  )
}

const SummaryItem = ({ item }: { item: SummaryDto }) => {
  return (
    <Box style={itemStyles.container}>
      <Box direction="row" gap={1}>
        <Text style={itemStyles.time}>{item.summary}</Text>
      </Box>
    </Box>
  )
}

const formatDuration = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return `${hours}:${minutes}:${seconds}`;
}

export default SermonSummary;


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