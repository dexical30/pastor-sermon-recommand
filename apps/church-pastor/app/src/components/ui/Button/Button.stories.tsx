import type { Meta, StoryObj } from "@storybook/react-native";
import { Box } from "@ui";
import Button from "./index";
import { StoryWrapper } from "~storybook/ui";

const meta = {
  title: "Components/UI/Button",
  component: Button,
  decorators: [
    (Story) => (
      <StoryWrapper>
        <Story />
      </StoryWrapper>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "outline", "ghost", "danger"],
    },
    size: {
      control: "select",
      options: ["small", "medium", "large"],
    },
    loading: { control: "boolean" },
    fullWidth: { control: "boolean" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    variant: "primary",
    children: undefined,
  },
  render: (args) => (
    <Button {...args}>
      <Button.Text>Primary Button</Button.Text>
    </Button>
  ),
};

export const Secondary: Story = {
  args: {
    variant: "secondary",
    children: null,
  },
  render: (args) => (
    <Button {...args}>
      <Button.Text>Secondary</Button.Text>
    </Button>
  ),
};

export const Outline: Story = {
  args: {
    variant: "outline",
    children: null,
  },
  render: (args) => (
    <Button {...args}>
      <Button.Text>Outline</Button.Text>
    </Button>
  ),
};

export const Ghost: Story = {
  args: {
    variant: "ghost",
    children: null,
  },
  render: (args) => (
    <Button {...args}>
      <Button.Text>Ghost</Button.Text>
    </Button>
  ),
};

export const Danger: Story = {
  args: {
    variant: "danger",
    children: null,
  },
  render: (args) => (
    <Button {...args}>
      <Button.Text>Danger</Button.Text>
    </Button>
  ),
};

export const WithIcon: Story = {
  args: { children: null },
  render: (args) => (
    <Button {...args}>
      <Button.Icon name="Search" />
      <Button.Text>Search</Button.Text>
    </Button>
  ),
};

export const IconOnly: Story = {
  args: { children: null },
  render: (args) => (
    <Button {...args}>
      <Button.Icon name="Plus" />
    </Button>
  ),
};

export const Loading: Story = {
  args: {
    loading: true,
    children: null,
  },
  render: (args) => (
    <Button {...args}>
      <Button.Text>Loading...</Button.Text>
    </Button>
  ),
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: null,
  },
  render: (args) => (
    <Button {...args}>
      <Button.Text>Disabled</Button.Text>
    </Button>
  ),
};

export const FullWidth: Story = {
  args: {
    fullWidth: true,
    children: null,
  },
  render: (args) => (
    <Button {...args}>
      <Button.Text>Full Width</Button.Text>
    </Button>
  ),
};

export const Sizes: Story = {
  args: { children: null },
  render: () => (
    <Box direction="column" gap={12}>
      <Button size="small">
        <Button.Text>Small</Button.Text>
      </Button>
      <Button size="medium">
        <Button.Text>Medium</Button.Text>
      </Button>
      <Button size="large">
        <Button.Text>Large</Button.Text>
      </Button>
    </Box>
  ),
};
