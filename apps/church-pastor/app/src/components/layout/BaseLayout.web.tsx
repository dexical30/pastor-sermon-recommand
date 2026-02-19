import { StyleSheet } from "react-native-unistyles";
import { Box } from "../ui";

export default function BaseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box full style={styles.container}>
      <Box style={styles.content}>{children}</Box>
    </Box>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: "center",
  },
  content: {
    width: "100%",
    maxWidth: 700, // 모바일 최대 사이즈 (iPhone 14 Pro Max)
    flex: 1,
  },
}));
