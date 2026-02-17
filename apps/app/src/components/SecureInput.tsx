import { Box, Text, TextInput, type TextInputProps } from "@ui";
import { useImperativeHandle, useRef } from "react";
import { Pressable, StyleSheet, TextInput as RNTextInput } from "react-native";

export interface SecureInputProps extends TextInputProps {
  /** 텍스트 입력시 각 글자 대신 보여줄 컴포넌트 */
  renderSecureText?: (index: number) => React.ReactNode;
  /** 글자 간격 */
  gap?: number;
  /** ref (React 19+) */
  ref?: React.Ref<RNTextInput>;
}

export default function SecureInput({
  value = "",
  onChangeText,
  renderSecureText = () => <Text style={styles.dot}>●</Text>,
  gap = 8,
  style,
  ref,
  ...props
}: SecureInputProps) {
  const inputRef = useRef<RNTextInput>(null);
  const handlePress = () => {
    inputRef.current?.focus();
  };

  useImperativeHandle(ref, () => inputRef.current!);

  return (
    <Pressable onPress={handlePress} style={[styles.container, style]}>
      {/* 숨겨진 실제 TextInput */}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        style={styles.hiddenInput}
        caretHidden
        {...props}
      />

      {/* 글자 수만큼 보여지는 Secure Text */}
      <Box style={[styles.secureTextContainer, { gap }]}>
        {value.split("").map((_, index) => (
          <Box key={index}>{renderSecureText(index)}</Box>
        ))}
      </Box>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    minHeight: 48,
    justifyContent: "center",
  },
  hiddenInput: {
    position: "absolute",
    width: "100%",
    height: "100%",
    opacity: 0,
  },
  secureTextContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    fontSize: 24,
  },
});
