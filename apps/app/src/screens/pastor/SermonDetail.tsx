import BaseLayout from "@/src/components/layout/BaseLayout";
import Button from "@/src/components/ui/Button";
import { SermonDetailScreenProps } from "@/src/screens/pastor/navigation-types";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";
import SermonSummary from "./components/SermonSummary";

interface SermonDetailProps extends SermonDetailScreenProps {}


export default function SermonDetail({ route, navigation }: SermonDetailProps) {
  const { sermonId } = route.params;

  const handleTalkPress = () => {
    navigation.navigate("talkSermon", { sermonId });
  }

  return (
    <BaseLayout>
      <ScrollView contentContainerStyle={styles.container}>
        <SermonSummary sermonId={sermonId} scrollEnabled={false} />
        <SafeAreaView  edges={["bottom"]}/>
      </ScrollView>

      <Button style={styles.floatingButton} onPress={handleTalkPress}>
        <Button.Text>말씀 나눔하기</Button.Text>
      </Button>
    </BaseLayout>
  )
}

const styles = StyleSheet.create((theme,) => ({
  container: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 40,
    left: '50%',
    paddingHorizontal: theme.gap(2),
    transform: [{ translateX: '-50%' }],
    padding: theme.gap(1),
    alignItems: 'center',
    backgroundColor: theme.colors.success,
    borderWidth: 1,
    borderColor: theme.colors.dimmed,
    borderRadius: theme.gap(2),
    justifyContent: 'center',
  },
}));