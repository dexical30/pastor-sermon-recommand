import { Box, Text, TextInput } from "@ui";
import { useState } from "react";
import { ActivityIndicator, Pressable } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import type { LoginFormValues } from "../lib/login-form";

type Props = {
  onSubmit: (values: LoginFormValues) => void;
  error?: string | null;
  isPending?: boolean;
};

export default function IDPWLoginForm({
  onSubmit,
  error,
  isPending = false,
}: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  return (
    <Box style={styles.form}>
      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setUsername}
        placeholder="아이디"
        style={styles.input}
        value={username}
      />
      <TextInput
        onChangeText={setPassword}
        placeholder="비밀번호"
        secureTextEntry
        style={styles.input}
        value={password}
      />

      {!!error && <Text style={styles.error}>{error}</Text>}

      <Pressable
        disabled={isPending}
        onPress={() => onSubmit({ username, password })}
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
    </Box>
  );
}

const styles = StyleSheet.create({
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
});
