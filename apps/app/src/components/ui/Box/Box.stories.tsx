import type { Meta, StoryObj } from "@storybook/react-native";
import { Box, Text } from "@ui";
import { StoryWrapper } from "~storybook/ui";

const meta = {
  title: "Components/UI/Box",
  component: Box,
  decorators: [
    (Story) => (
      <StoryWrapper>
        <Story />
      </StoryWrapper>
    ),
  ],
  argTypes: {
    direction: {
      control: "select",
      options: ["column", "row"],
    },
    align: {
      control: "select",
      options: ["flex-start", "center", "flex-end", "stretch"],
    },
    justify: {
      control: "select",
      options: ["flex-start", "center", "flex-end", "space-between", "space-around"],
    },
  },
} satisfies Meta<typeof Box>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: undefined,
  },
  render: (args) => (
    <Box {...args}>
      <Text>Box content</Text>
    </Box>
  ),
};

export const Row: Story = {
  args: {
    direction: "row",
    gap: 8,
  },
  render: (args) => (
    <Box {...args}>
      <Box style={{ width: 40, height: 40, backgroundColor: "#ccc" }} />
      <Box style={{ width: 40, height: 40, backgroundColor: "#999" }} />
      <Box style={{ width: 40, height: 40, backgroundColor: "#666" }} />
    </Box>
  ),
};

export const Center: Story = {
  args: {
    center: true,
    style: { height: 120, backgroundColor: "#f0f0f0", borderRadius: 8 },
  },
  render: (args) => (
    <Box {...args}>
      <Text>Centered content</Text>
    </Box>
  ),
};

export const WithGap: Story = {
  args: {
    direction: "column",
    gap: 16,
  },
  render: (args) => (
    <Box {...args}>
      <Text>Item 1</Text>
      <Text>Item 2</Text>
      <Text>Item 3</Text>
    </Box>
  ),
};
