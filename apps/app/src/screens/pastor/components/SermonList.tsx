import { SermonResponseDto } from "@/src/api";
import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import { querySermonListByPastorIdOptions } from "@/src/features/sermon/qeury";
import { useQuery } from "@tanstack/react-query";
import { FlatList, FlatListProps, Pressable } from "react-native";
import { StyleSheet } from "react-native-unistyles";

interface SermonListProps extends Omit<FlatListProps<SermonResponseDto>, "data" | "renderItem" | "keyExtractor"> {
  pastorId: number;
  onItemPress?: (sermon: SermonResponseDto) => void;
}

const SermonList = ({ pastorId, onItemPress, ...props }: SermonListProps) => {

  const { data: sermons } = useQuery({
    ...querySermonListByPastorIdOptions(pastorId),
  });

  return (
    <FlatList
      {...props}  
      data={sermons?.data?.items}
      renderItem={({ item }) => <SermonItem sermon={item} onPress={onItemPress} />}
      keyExtractor={(item) => item.id.toString()}
    />
  )
}

const SermonItem = ({ sermon, onPress }: { sermon: SermonResponseDto, onPress?: (sermon: SermonResponseDto) => void }) => {
  return (
    <Pressable onPress={() => onPress?.(sermon)}>
      <Box style={itemStyles.container}>
        <Text style={itemStyles.title}>{sermon.title}</Text>
        <Text style={itemStyles.description}>{sermon.description}</Text>
      </Box>
    </Pressable>
  )
}

export default SermonList;

const itemStyles = StyleSheet.create((theme) => ({
  container: {
    padding: theme.gap(2),
    borderRadius: theme.gap(1),
    borderWidth: 1,
    borderColor: theme.colors.dimmed,
  },
  title: {
    fontSize: theme.text.subtitle,
    fontWeight: "bold",
  },
  description: {
    fontSize: theme.text.body,
    color: theme.colors.text,
  },
}));