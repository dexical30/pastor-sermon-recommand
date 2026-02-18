import type { Meta, StoryObj } from "@storybook/react-native";
import { Text, TextInput } from "@ui";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { StoryWrapper } from "~storybook/ui";

const styles = StyleSheet.create({
  multiline: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  labelRow: {
    gap: 4,
  },
  label: {
    marginBottom: 4,
  },
});

const meta = {
  title: "Components/UI/TextInput",
  component: TextInput,
  decorators: [
    (Story) => (
      <StoryWrapper>
        <Story />
      </StoryWrapper>
    ),
  ],
  argTypes: {
    placeholder: { control: "text" },
    editable: { control: "boolean" },
    multiline: { control: "boolean" },
    secureTextEntry: { control: "boolean" },
  },
} satisfies Meta<typeof TextInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: "Enter text...",
  },
};

export const WithValue: Story = {
  render: function WithValueStory(args) {
    const [value, setValue] = useState("Hello");
    return (
      <TextInput
        {...args}
        value={value}
        onChangeText={setValue}
        placeholder="Type here..."
      />
    );
  },
};

export const Multiline: Story = {
  args: {
    placeholder: "Multiple lines...",
    multiline: true,
    numberOfLines: 4,
    style: styles.multiline,
  },
};

export const Password: Story = {
  args: {
    placeholder: "Password",
    secureTextEntry: true,
  },
};

export const WithLabel: Story = {
  render: function WithLabelStory(args) {
    return (
      <View style={styles.labelRow}>
        <Text type="caption" style={styles.label}>
          Label
        </Text>
        <TextInput {...args} placeholder="Labeled input" />
      </View>
    );
  },
};
