import BaseLayout from "@/src/components/layout/BaseLayout";
import { Box } from "@/src/components/ui";
import Text from "@/src/components/ui/Text";
import { querySummarySermonOptions } from "@/src/features/pastor/summary-sermon";
import { useQuery } from "@tanstack/react-query";
import { FlatList, ScrollView } from "react-native";

import { SummaryDto } from "@/src/api";
import { useCallback } from "react";
import { DetailScreenProps } from "./navigation-types";



export default function DetailScreen({ route }: DetailScreenProps) {
  const { sermonId } = route.params;

  const { data: summaries } = useQuery({
    ...querySummarySermonOptions(sermonId),
  });


  const renderSummary = useCallback(({ item }: { item: SummaryDto }) => {

    

    return (
      <Box style={{ padding: 10, borderBottomWidth: 1, borderBottomColor: "gray" }}>
        <Text>{item.startAt / 1000 / 60}분 - {item.endAt/ 1000 / 60}분</Text>
        <Text style={{ fontSize: 18 }}>{item.summary}</Text>
        <Text>{item.summaryType}</Text>
      </Box>
    );
  }, []);



  return (
    <BaseLayout>
      <ScrollView>
        <Box>
          <Text>Detail</Text>
        </Box>

        <Box>
          <Text>Summaries</Text>
          <FlatList
            data={summaries?.summaries}
            renderItem={renderSummary}
          />
        </Box>
      </ScrollView>
    </BaseLayout>
  );
}
