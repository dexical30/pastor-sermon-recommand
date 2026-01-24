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
    paddingHorizontal: theme.gap(3),
    paddingVertical: theme.gap(2),
    borderTopWidth: 1,
    borderTopColor: theme.colors.dimmed,
    backgroundColor: theme.colors.background,
    alignItems: "center",
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  input: {
    flex: 1,
    paddingTop: theme.gap(1.5),
    paddingBottom: theme.gap(1.5),
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: theme.gap(2),
    paddingVertical: theme.gap(1.5),
    backgroundColor: theme.colors.dimmed,
    lineHeight: 20,
    borderRadius: 22,
    fontSize: 16,
    color: theme.colors.text,
    borderWidth: 1,
    borderColor: 'transparent',
  },
}));

export default MessageBox;
