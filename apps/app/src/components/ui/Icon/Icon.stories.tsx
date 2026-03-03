import type { Meta, StoryObj } from "@storybook/react-native";
import { Box, Text } from "@ui";
import { StoryWrapper } from "~storybook/ui";
import Icon, { type IconProps } from "./Icon";

const meta = {
  title: "Components/UI/Icon",
  component: Icon,
  decorators: [
    (Story) => (
      <StoryWrapper>
        <Story />
      </StoryWrapper>
    ),
  ],
  argTypes: {
    name: {
      control: "select",
      options: ["Activity", "Search", "Settings", "ChevronRight", "Plus", "Heart", "User"],
    },
    size: { control: "number" },
    color: { control: "color" },
  },
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

const sampleIcons: IconProps["name"][] = [
  "Activity",
  "Search",
  "Settings",
  "ChevronRight",
  "Plus",
  "Heart",
  "User",
];

export const Default: Story = {
  args: {
    name: "Activity",
    size: 24,
  },
};

export const Sizes: Story = {
  args: { name: "Search", size: 24 },
  render: (args) => (
    <Box direction="row" gap={16} align="center">
      <Icon {...args} size={16} />
      <Icon {...args} size={24} />
      <Icon {...args} size={32} />
      <Icon {...args} size={48} />
    </Box>
  ),
};

export const WithColor: Story = {
  args: {
    name: "Heart",
    size: 32,
    color: "#e74c3c",
  },
};

export const IconSet: Story = {
  args: { name: "Activity", size: 28 },
  render: (args) => (
    <Box direction="row" gap={24} style={{ flexWrap: "wrap" }}>
      {sampleIcons.map((name) => (
        <Box key={name} align="center" gap={4} style={{ width: 64 }}>
          <Icon {...args} name={name} size={28} />
          <Text type="caption">{name}</Text>
        </Box>
      ))}
    </Box>
  ),
};
