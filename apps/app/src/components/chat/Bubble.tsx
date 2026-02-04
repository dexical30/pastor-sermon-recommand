import { SourceDto } from "@packages/api";
import { Pressable, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import Box from "../ui/Box";
import Text from "../ui/Text";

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
      <Box style={styles.messageRow}>
        {/* {role === "receiver" && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>🤖</Text>
          </View>
        )} */}
        <Box style={styles.messageContent}>
          {role === "receiver" && (
            <Box direction="row" align="center" gap={2} >
              <Text style={styles.roleLabel}>Pastor AI</Text>
            </Box>
          )}
          {role === "sender" && (
            <Text style={styles.roleLabel}>나</Text>
          )}
          <Box style={styles.bubble}>
            <Text style={styles.text}>{text}</Text>
            {sources && Array.isArray(sources) && sources.length > 0 && role === "receiver" && (
              <Box style={styles.sourcesContainer}>
                <Text style={styles.sourcesLabel}>📚 참고 출처 ({sources.length})</Text>
                {sources.map((source, index) => {
                  const formatTime = (ms: number) => {
                    const totalSeconds = Math.floor(ms / 1000);
                    const minutes = Math.floor(totalSeconds / 60);
                    const seconds = totalSeconds % 60;
                    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
                  };

                  const previewText = source.text?.length > 100 
                    ? source.text.substring(0, 100) + '...' 
                    : source.text;

                  return (
                    <Pressable
                      key={source.id || index}
                      onPress={() => onSourcePress?.(source)}
                      style={styles.sourceItem}
                    >
                      <Box style={styles.sourceHeader}>
                        <Text style={styles.sourceTitle}>
                          {source.sermonTitle || `설교 ${source.sermonId || ""}`}
                        </Text>
                        {(source.start !== undefined || source.end !== undefined) && (
                          <Text style={styles.sourceTime}>
                            {source.start !== undefined && formatTime(source.start)}
                            {source.start !== undefined && source.end !== undefined && ' - '}
                            {source.end !== undefined && formatTime(source.end)}
                          </Text>
                        )}
                      </Box>
                      {previewText && (
                        <Text style={styles.sourcePreview} numberOfLines={2}>
                          {previewText}
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </Box>
            )}
          </Box>
        </Box>
        {role === "sender" && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>👤</Text>
          </View>
        )}
      </Box>
    </Box>
  );
};

const styles = StyleSheet.create((theme) => ({
  container: {
    width: "100%",
    paddingVertical: theme.gap(1.5),
    variants: {
      role: {
        sender: {
          backgroundColor: "rgba(0, 122, 255, 0.03)",
        },
        receiver: {
          backgroundColor: theme.colors.background,
        },
      },
    },
  },
  messageRow: {
    flexDirection: "row",
    width: "100%",
    paddingHorizontal: theme.gap(3),
    alignItems: "flex-start",
    gap: theme.gap(2),
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.dimmed,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 13,
  },
  messageContent: {
    flex: 1,
    minWidth: 0,
  },
  roleLabel: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: theme.gap(0.5),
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
    width: "100%",
    paddingVertical: theme.gap(1.5),
    paddingHorizontal: 0,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors.text,
  },
  sourcesContainer: {
    marginTop: theme.gap(2.5),
    paddingTop: theme.gap(2.5),
    borderTopWidth: 1,
    borderTopColor: theme.colors.dimmed,
  },
  sourcesLabel: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: theme.gap(1.5),
    color: theme.colors.text,
    opacity: 0.8,
  },
  sourceItem: {
    paddingVertical: theme.gap(1.5),
    paddingHorizontal: theme.gap(2),
    marginBottom: theme.gap(1),
    borderRadius: 12,
    backgroundColor: theme.colors.dimmed,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  sourceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.gap(0.75),
    gap: theme.gap(1),
  },
  sourceTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "#007AFF",
    lineHeight: 20,
  },
  sourceTime: {
    fontSize: 12,
    color: theme.colors.text,
    opacity: 0.5,
    flexShrink: 0,
  },
  sourcePreview: {
    fontSize: 13,
    color: theme.colors.text,
    opacity: 0.7,
    lineHeight: 18,
    marginTop: theme.gap(0.5),
  },
}));

export default Bubble;
