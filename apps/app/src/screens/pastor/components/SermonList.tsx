import { SermonResponseDto } from "@packages/api";
import Box from "@/src/components/ui/Box";
import Text from "@/src/components/ui/Text";
import { querySermonListByPastorIdOptions } from "@/src/features/sermon/qeury";
import { useQuery } from "@tanstack/react-query";
import { FlatList, FlatListProps, Pressable, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

interface SermonListProps extends Omit<FlatListProps<SermonResponseDto>, "data" | "renderItem" | "keyExtractor"> {
  pastorId: number;
  onItemPress?: (sermon: SermonResponseDto) => void;
}

const SermonList = ({ pastorId, onItemPress, ...props }: SermonListProps) => {

  const { data: sermons } = useQuery({
    ...querySermonListByPastorIdOptions(pastorId),
  });

  if (!sermons?.data?.items || sermons.data.items.length === 0) {
    return (
      <Box style={emptyStyles.container}>
        <Text style={emptyStyles.text}>아직 등록된 설교가 없습니다</Text>
      </Box>
    );
  }

  return (
    <FlatList
      {...props}  
      data={sermons?.data?.items}
      renderItem={({ item, index }) => (
        <SermonItem 
          sermon={item} 
          onPress={onItemPress}
          isFirst={index === 0}
        />
      )}
      keyExtractor={(item) => item.id.toString()}
    />
  )
}

const SermonItem = ({ 
  sermon, 
  onPress,
  isFirst = false,
}: { 
  sermon: SermonResponseDto; 
  onPress?: (sermon: SermonResponseDto) => void;
  isFirst?: boolean;
}) => {
  return (
    <Pressable 
      onPress={() => onPress?.(sermon)}
      style={({ pressed }) => [
        itemStyles.pressable,
        pressed && itemStyles.pressed,
      ]}
    >
      <Box style={itemStyles.container}>
        {/* 아이콘/인디케이터 */}
        <View style={itemStyles.iconContainer}>
          <View style={itemStyles.iconCircle}>
            <Text style={itemStyles.iconText}>📖</Text>
          </View>
        </View>

        {/* 내용 */}
        <Box style={itemStyles.content} gap={0.5}>
          <Text style={itemStyles.title} numberOfLines={2}>
            {sermon.title}
          </Text>
          {sermon.description && (
            <Text style={itemStyles.description} numberOfLines={3}>
              {sermon.description}
            </Text>
          )}
        </Box>

        {/* 화살표 아이콘 */}
        <View style={itemStyles.arrowContainer}>
          <Text style={itemStyles.arrow}>→</Text>
        </View>
      </Box>
    </Pressable>
  )
}

export default SermonList;

const itemStyles = StyleSheet.create((theme) => ({
  pressable: {
    marginBottom: theme.gap(2),
  },
  pressed: {
    opacity: 0.7,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    padding: theme.gap(3),
    borderRadius: 16,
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
  iconContainer: {
    marginRight: theme.gap(2),
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.dimmed,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: theme.text.subtitle,
    fontWeight: '700',
    color: theme.colors.text,
    lineHeight: 24,
  },
  description: {
    fontSize: theme.text.caption,
    color: theme.colors.text,
    opacity: 0.7,
    lineHeight: 20,
    marginTop: theme.gap(0.5),
  },
  arrowContainer: {
    marginLeft: theme.gap(2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    fontSize: 20,
    color: theme.colors.primary,
    opacity: 0.5,
  },
}));

const emptyStyles = StyleSheet.create((theme) => ({
  container: {
    padding: theme.gap(4),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  text: {
    fontSize: theme.text.body,
    color: theme.colors.text,
    opacity: 0.5,
  },
}));