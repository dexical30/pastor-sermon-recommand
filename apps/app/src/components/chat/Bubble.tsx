import { StyleSheet } from "react-native-unistyles";
import { Pressable } from "react-native";
import Box from "../ui/Box";
import Text from "../ui/Text";
import { SourceDto } from "@/src/api";

export type MessageRole = "sender" | "receiver";

export interface BubbleProps {
  text: string;
  role: MessageRole;
  sources?: SourceDto[];
  onSourcePress?: (source: SourceDto) => void;
}

const Bubble = ({ text, role, sources, onSourcePress }: BubbleProps) => {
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
        {sources && sources.length > 0 && role === "receiver" && (
          <Box style={styles.sourcesContainer}>
            <Text style={styles.sourcesLabel}>출처:</Text>
            {sources.map((source, index) => (
              <Pressable
                key={source.id}
                onPress={() => onSourcePress?.(source)}
                style={styles.sourceItem}
              >
                <Text style={styles.sourceText}>
                  {index + 1}. {source.sermonTitle || `설교 ${source.sermonId || ""}`}
                </Text>
              </Pressable>
            ))}
          </Box>
        )}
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
  sourcesContainer: {
    marginTop: theme.gap(1.5),
    paddingTop: theme.gap(1.5),
    borderTopWidth: 1,
    borderTopColor: theme.colors.dimmed,
  },
  sourcesLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: theme.gap(0.5),
    color: theme.colors.text,
    opacity: 0.7,
  },
  sourceItem: {
    paddingVertical: theme.gap(0.5),
    paddingHorizontal: theme.gap(1),
    marginVertical: theme.gap(0.25),
    borderRadius: 8,
    backgroundColor: theme.colors.dimmed,
  },
  sourceText: {
    fontSize: 13,
    color: "#007AFF",
    textDecorationLine: "underline",
  },
}));

export default Bubble;
