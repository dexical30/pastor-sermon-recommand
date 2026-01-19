import { TextInput, TextInputProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";
import Box from "../ui/Box";
import Button from "../ui/Button";

export interface MessageBoxProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  placeholder?: string;
  disabled?: boolean;
  inputProps?: Omit<TextInputProps, "value" | "onChangeText" | "placeholder">;
}

const MessageBox = ({
  value,
  onChangeText,
  onSend,
  placeholder = "메시지를 입력하세요...",
  disabled = false,
  inputProps,
}: MessageBoxProps) => {
  return (
    <SafeAreaView edges={["bottom"]}>
      <Box style={styles.container} direction="row" gap={8}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8E8E93"
          multiline
          maxLength={1000}
          {...inputProps}
        />
        <Button onPress={onSend} disabled={disabled || !value.trim()}>
          <Button.Icon name="Send" />
        </Button>
      </Box>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create((theme) => ({
  container: {
    paddingHorizontal: theme.gap(2),
    paddingVertical: theme.gap(1),
    borderTopWidth: 1,
    borderTopColor: theme.colors.dimmed,
    backgroundColor: theme.colors.background,
    alignItems: "center",
  },
  input: {
    flex: 1,
    paddingTop: theme.gap(1.5),
    paddingBottom: theme.gap(1.5),
    minHeight: 40,
    maxHeight: 100,
    paddingHorizontal: theme.gap(1.5),
    paddingVertical: theme.gap(1),
    backgroundColor: theme.colors.dimmed,
    lineHeight: 20,
    borderRadius: 20,
    fontSize: 16,
    color: theme.colors.text,
  },
}));

export default MessageBox;
