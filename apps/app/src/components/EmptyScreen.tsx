import { Button } from "react-native";
import { Box, Text } from "./ui";

interface EmptyScreenProps {
  title: string;
  description: string;
  buttons?: {
    label: string;
    onPress: () => void;
  }[];
}

export default function EmptyScreen({
  title,
  description,
  buttons,
}: EmptyScreenProps) {
  return (
    <Box center full>
      <Text>{title}</Text>
      <Text>{description}</Text>

      <Box direction="column" gap={16}>
        {buttons?.map((button) => (
          <Button
            key={button.label}
            onPress={button.onPress}
            title={button.label}
          />
        ))}
      </Box>
    </Box>
  );
}
