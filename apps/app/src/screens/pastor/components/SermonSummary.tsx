


import { SummaryDto } from "@/src/api";
import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import { querySermonSummaryOptions } from "@/src/features/sermon/qeury";
import { useQuery } from "@tanstack/react-query";
import { FlatList, FlatListProps, View } from "react-native";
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
      renderItem={({ item, index }) => <SummaryItem item={item} index={index} />}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={listStyles.listContent}
    />
  )
}

const SummaryItem = ({ item, index }: { item: SummaryDto; index: number }) => {
  return (
    <Box style={itemStyles.container}>
      <View style={itemStyles.iconContainer}>
        <Text style={itemStyles.iconText}>📝</Text>
      </View>
      <Box style={itemStyles.content}>
        <Text style={itemStyles.summaryText}>{item.summary}</Text>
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


const listStyles = StyleSheet.create((theme) => ({
  listContent: {
    gap: theme.gap(2),
  },
}));

const itemStyles = StyleSheet.create((theme) => ({
  container: {
    flexDirection: 'row',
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
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.dimmed,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.gap(2),
    flexShrink: 0,
  },
  iconText: {
    fontSize: 20,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  summaryText: {
    fontSize: theme.text.body,
    lineHeight: 24,
    color: theme.colors.text,
  },
}));