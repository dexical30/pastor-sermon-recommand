import type { Meta, StoryObj } from "@storybook/react-native";
import { Text } from "@ui/Text";
import { StoryWrapper } from "~storybook/ui";

const meta = {
  title: "Components/UI/Text",
  component: Text,
  decorators: [
    (Story) => (
      <StoryWrapper>
        <Story />
      </StoryWrapper>
    ),
  ],
  argTypes: {
    type: {
      control: "select",
      options: ["h1", "h2", "h3", "h4", "body", "caption"],
    },
    fontFamily: {
      control: "select",
      options: ["default", "verse"],
    },
  },
} satisfies Meta<typeof Text>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    type: "body",
    children: "Hello, world!",
  },
};
