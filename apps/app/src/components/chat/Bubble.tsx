import { StyleSheet } from "react-native-unistyles";
import Box from "../ui/Box";
import Text from "../ui/Text";

export type MessageRole = "sender" | "receiver";

export interface BubbleProps {
  text: string;
  role: MessageRole;
}

const Bubble = ({ text, role }: BubbleProps) => {
  styles.useVariants({ role });

  return (
    <Box style={styles.container}>
      <Box style={styles.roleLabel}>
        <Text style={styles.roleLabelText}>
          {role === "sender" ? "ME" : "Pastor AI"}
        </Text>
      </Box>
      <Box style={styles.bubble}>
        <Text style={styles.text}>{text}</Text>
      </Box>
    </Box>
  );
};

const styles = StyleSheet.create((theme) => ({
  container: {
    marginVertical: theme.gap(1),
    paddingHorizontal: theme.gap(2),
    variants: {
      role: {
        sender: {
          alignItems: "flex-end",
        },
        receiver: {
          alignItems: "flex-start",
        },
      },
    },
  },
  roleLabel: {
    marginBottom: theme.gap(0.5),
    variants: {
      role: {
        sender: {},
        receiver: {},
      },
    },
  },
  roleLabelText: {
    fontSize: 12,
    variants: {
      role: {
        sender: {
          color: "#007AFF",
        },
        receiver: {
          color: "#8E8E93",
        },
      },
    },
  },
  bubble: {
    maxWidth: "80%",
    paddingVertical: theme.gap(1),
    paddingHorizontal: theme.gap(1.5),
    borderRadius: 16,
    variants: {
      role: {
        sender: {
          backgroundColor: "#007AFF",
          borderBottomRightRadius: 4,
        },
        receiver: {
          backgroundColor: theme.colors.dimmed,
          borderBottomLeftRadius: 4,
        },
      },
    },
  },
  text: {
    fontSize: 16,
    lineHeight: 22,
    variants: {
      role: {
        sender: {
          color: "#FFFFFF",
        },
        receiver: {
          color: theme.colors.text,
        },
      },
    },
  },
}));

export default Bubble;
