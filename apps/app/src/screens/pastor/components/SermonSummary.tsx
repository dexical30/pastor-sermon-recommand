


import { SummaryDto } from "@packages/api";
import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import { querySermonSummaryOptions } from "@/src/features/sermon/qeury";
import { useQuery } from "@tanstack/react-query";
import { FlatListProps } from "react-native";
import { StyleSheet } from "react-native-unistyles";

interface SermonSummaryProps extends Omit<FlatListProps<SummaryDto>, "data" | "renderItem" | "keyExtractor"> {
  sermonId: number
}

const SermonSummary = ({ sermonId, ...props }: SermonSummaryProps) => {


  const { data: summaries } = useQuery({
    ...querySermonSummaryOptions(sermonId),
  });

  
  const summary = summaries?.data?.items?.at(-1);

  if (!summary) return null;

  return (
    <SummaryItem 
      item={summary}
      index={0}
    />
  )
}

const SummaryItem = ({ item, index }: { item: SummaryDto; index: number }) => {
  return (
    <Box style={itemStyles.container}>
      <Box style={itemStyles.content}>
        <Text style={itemStyles.summaryText}>{item.summary}</Text>
      </Box>
    </Box>
  )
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