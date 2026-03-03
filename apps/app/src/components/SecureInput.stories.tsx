import type { Meta, StoryObj } from "@storybook/react-native";
import { Box, Text } from "@ui";
import { useState } from "react";
import { StyleSheet } from "react-native";
import SecureInput, { SecureInputProps } from "./SecureInput";

const meta = {
  title: "Components/SecureInput",
  component: SecureInput,
  decorators: [
    (Story) => (
      <Box style={styles.container}>
        <Story />
      </Box>
    ),
  ],
  argTypes: {
    value: {
      control: "text",
      description: "입력값",
    },
    gap: {
      control: { type: "number", min: 0, max: 24 },
      description: "글자 간격",
    },
    maxLength: {
      control: { type: "number", min: 1, max: 10 },
      description: "최대 글자 수",
    },
  },
} satisfies Meta<typeof SecureInput>;

export default meta;

type Story = StoryObj<typeof meta>;

// 기본 스토리
export const Default: Story = {
  args: {
    value: "1234",
    gap: 8,
  },
};

// PIN 입력 스토리
export const PinInput: Story = {
  args: {
    value: "12",
    gap: 12,
    maxLength: 4,
  },
  render: function Render(args: SecureInputProps) {
    const [value, setValue] = useState(args.value || "");

    return (
      <Box>
        <Text style={styles.label}>PIN 입력 (4자리)</Text>
        <SecureInput
          {...args}
          value={value}
          onChangeText={setValue}
          keyboardType="number-pad"
          renderSecureText={(index) => (
            <Box style={styles.pinDot}>
              <Text style={styles.pinText}>
                {index < value.length ? "●" : "○"}
              </Text>
            </Box>
          )}
        />
      </Box>
    );
  },
};

// 커스텀 렌더링 스토리
export const CustomRender: Story = {
  args: {
    value: "ABC",
    gap: 16,
  },
  render: function Render(args: SecureInputProps) {
    const [value, setValue] = useState(args.value || "");

    return (
      <Box>
        <Text style={styles.label}>커스텀 보안 텍스트</Text>
        <SecureInput
          {...args}
          value={value}
          onChangeText={setValue}
          renderSecureText={(index) => (
            <Box style={styles.customBox}>
              <Text style={styles.customText}>
                {index < value.length ? "★" : "☆"}
              </Text>
            </Box>
          )}
        />
      </Box>
    );
  },
};

// OTP 입력 스토리
export const OtpInput: Story = {
  args: {
    value: "",
    gap: 8,
    maxLength: 6,
  },
  render: function Render(args: SecureInputProps) {
    const [value, setValue] = useState(args.value || "");

    return (
      <Box>
        <Text style={styles.label}>OTP 입력 (6자리)</Text>
        <SecureInput
          {...args}
          value={value}
          onChangeText={setValue}
          keyboardType="number-pad"
          renderSecureText={(index) => (
            <Box
              style={[
                styles.otpBox,
                index < value.length && styles.otpBoxFilled,
              ]}
            >
              <Text style={styles.otpText}>
                {index < value.length ? value[index] : ""}
              </Text>
            </Box>
          )}
        />
      </Box>
    );
  },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  pinDot: {
    width: 48,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  pinText: {
    fontSize: 24,
    color: "#333",
  },
  customBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#e0e0ff",
    justifyContent: "center",
    alignItems: "center",
  },
  customText: {
    fontSize: 20,
    color: "#6366f1",
  },
  otpBox: {
    width: 44,
    height: 52,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  otpBoxFilled: {
    borderColor: "#6366f1",
    backgroundColor: "#f0f0ff",
  },
  otpText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
  },
});
