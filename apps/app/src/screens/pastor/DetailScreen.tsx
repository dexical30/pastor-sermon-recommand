import BaseLayout from "@/src/components/layout/BaseLayout";
import Text from "@/src/components/ui/Text";
import { useQuery } from "@tanstack/react-query";

import { SermonResponseDto } from "@/src/api";
import { queryPastorDetailOptions } from "@/src/features/pastor/pastor-detail";
import { DetailScreenProps } from "@/src/screens/pastor/navigation-types";
import { Image } from "expo-image";
import { ScrollView } from "react-native";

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

  return (
    <BaseLayout>
      <ScrollView>
        <Image source={require("@/assets/mock/sample-banner.png")} style={{ width: "100%", height: 200 }} />
        <Text>{pastor?.data?.name}</Text>
        <Text>{pastor?.data?.description}</Text>
        <Text>{pastor?.data?.thumbnail}</Text>
        <SermonList pastorId={pastorId} scrollEnabled={false} onItemPress={handleSermonPress} />
      </ScrollView>
      <Button style={styles.floatingButton} onPress={handleTalkPress}>
        <Button.Text>말씀 나눔하기</Button.Text>
      </Button>
    </BaseLayout>
  );

}


const styles = StyleSheet.create((theme) => ({
  floatingButton: {
    position: 'absolute',
    bottom: 40,
    left: '50%',
    transform: [{ translateX: '-50%' }],
  },
}));