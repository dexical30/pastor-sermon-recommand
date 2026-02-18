import type { Meta, StoryObj } from "@storybook/react-native";
import { Box, Page, Text } from "@ui";
import { StoryWrapper } from "~storybook/ui";

const meta = {
  title: "Components/UI/Page",
  component: Page,
  decorators: [
    (Story) => (
      <StoryWrapper>
        <Box style={{ height: 200, overflow: "hidden", borderRadius: 8 }}>
          <Story />
        </Box>
      </StoryWrapper>
    ),
  ],
} satisfies Meta<typeof Page>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: undefined,
  },
  render: (args) => (
    <Page {...args}>
      <Box style={{ padding: 16 }} gap={8}>
        <Text type="h3">Page Title</Text>
        <Text>Page body content. Uses theme background and fills available space.</Text>
      </Box>
    </Page>
  ),
};

export const WithMultipleSections: Story = {
  render: (args) => (
    <Page {...args}>
      <Box gap={24} style={{ padding: 16 }}>
        <Text type="h4">Section 1</Text>
        <Text>First section content.</Text>
        <Text type="h4">Section 2</Text>
        <Text>Second section content.</Text>
      </Box>
    </Page>
  ),
};
