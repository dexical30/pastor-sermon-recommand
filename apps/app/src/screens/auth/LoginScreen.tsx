import Input from "@/src/components/ui/Input";
import { loginIdPW } from "@/src/features/auth/login";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { LoginScreenProps } from "./navigation-types";

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const {
    mutate: login,
    isPending,
    error,
  } = useMutation({
    mutationFn: async ({
      username,
      password,
    }: {
      username: string;
      password: string;
    }) => {
      if (!username.trim() || !password.trim()) {
        throw new Error("아이디와 비밀번호를 모두 입력해주세요.");
      }

      return await loginIdPW(username, password);
    },
    onSuccess: () => {
      Alert.alert("로그인 성공", "안녕하세요!");
      navigation.getParent()?.navigate("pastor", {
        screen: "detail",
        params: { pastorId: 1 },
      });
    },
    onError: (error) => {
      Alert.alert("로그인 실패", error.message);
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboardContainer}
      >
        <View style={styles.content}>
          <Text style={styles.title}>로그인</Text>
          <Text style={styles.subtitle}>아이디/비밀번호로 로그인하세요.</Text>

          <View style={styles.form}>
            <Input
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setUsername}
              placeholder="아이디"
              style={styles.input}
              value={username}
            />
            <Input
              onChangeText={setPassword}
              placeholder="비밀번호"
              secureTextEntry
              style={styles.input}
              value={password}
            />

            {error && <Text style={styles.error}>{error.message}</Text>}

            <Pressable
              disabled={isPending}
              onPress={() => login({ username, password })}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
                isPending && styles.buttonDisabled,
              ]}
            >
              {isPending ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.buttonText}>로그인</Text>
              )}
            </Pressable>
          </View>

          <Pressable onPress={() => navigation.navigate("signup")}>
            <Text style={styles.link}>회원가입 하러가기</Text>
          </Pressable>
        </View>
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
  form: {
    gap: 12,
  },
  input: {
    borderColor: "#ddd",
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  button: {
    alignItems: "center",
    backgroundColor: "#111",
    borderRadius: 10,
    minHeight: 48,
    justifyContent: "center",
  },
  buttonPressed: {
    opacity: 0.9,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  error: {
    color: "#cc0000",
    fontSize: 13,
  },
  link: {
    color: "#2563eb",
    fontSize: 14,
    textAlign: "center",
  },
});
