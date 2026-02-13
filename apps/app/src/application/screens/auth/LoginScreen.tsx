import { IDPWLoginForm, loginIDPWMutationOptions } from "@/src/features/auth/login";
import Box from "@ui/Box";
import Text from "@ui/Text";
import { useMutation } from "@tanstack/react-query";
import { Alert, KeyboardAvoidingView, Platform, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";
import type { LoginScreenProps } from "./navigation-types";

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const { mutate: login, isPending, error } = useMutation({
    ...loginIDPWMutationOptions,
    onSuccess: () => {
      Alert.alert("로그인 성공", "안녕하세요!");
      navigation.getParent()?.navigate("pastor", {
        screen: "detail",
        params: { pastorId: 1 },
      });
    },
    onError: (mutationError) => {
      Alert.alert("로그인 실패", mutationError.message);
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboardContainer}
      >
        <Box style={styles.content}>
          <Text style={styles.title}>로그인</Text>
          <Text style={styles.subtitle}>아이디/비밀번호로 로그인하세요.</Text>

          <IDPWLoginForm
            onSubmit={(values) => login(values)}
            error={error?.message ?? null}
            isPending={isPending}
          />

          <Pressable onPress={() => navigation.navigate("signup")}>
            <Text style={styles.link}>회원가입 하러가기</Text>
          </Pressable>
        </Box>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    gap: 16,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    color: "#666",
    fontSize: 14,
    marginBottom: 12,
  },
  link: {
    color: "#2563eb",
    fontSize: 14,
    textAlign: "center",
  },
});
