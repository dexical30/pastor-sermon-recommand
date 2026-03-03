import BaseLayout from "@/src/components/layout/BaseLayout";
import Button from "@/src/components/ui/Button";
import { Text } from "@ui";
import { clearAccessToken } from "@/src/shared/auth/storage";
import { Alert, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";
import { HomeTabScreenProps } from "./navigation-types";

export default function MyScreen({ navigation }: HomeTabScreenProps<"my">) {
  const onLogout = async () => {
    await clearAccessToken();
    navigation.getParent()?.getParent()?.reset({
      index: 0,
      routes: [{ name: "auth", params: { screen: "login" } }],
    });
    Alert.alert("로그아웃", "로그아웃 되었습니다.");
  };

  return (
    <BaseLayout>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>마이</Text>
          <Text style={styles.subtitle}>내 정보와 설정을 관리하세요.</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.actions}>
            <Button variant="secondary" size="large" fullWidth>
              <Button.Text>본인정보</Button.Text>
            </Button>
            <Button variant="secondary" size="large" fullWidth>
              <Button.Text>설정</Button.Text>
            </Button>
          </View>

          <Button variant="danger" size="large" fullWidth onPress={onLogout}>
            <Button.Text>로그아웃</Button.Text>
          </Button>
        </View>
      </SafeAreaView>
    </BaseLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  safeArea: {
    flex: 1,
  },
  header: {
    borderBottomColor: theme.colors.dimmed,
    borderBottomWidth: 1,
    paddingHorizontal: theme.gap(3),
    paddingVertical: theme.gap(2),
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.text.title.fontSize,
    fontWeight: "700",
  },
  subtitle: {
    color: theme.colors.text,
    fontSize: theme.text.caption.fontSize,
    marginTop: theme.gap(0.5),
    opacity: 0.7,
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: theme.gap(2),
    paddingHorizontal: theme.gap(3),
    paddingTop: theme.gap(2),
  },
  actions: {
    gap: theme.gap(1.5),
  },
}));
