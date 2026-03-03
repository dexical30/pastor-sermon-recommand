import { StyleSheet } from "react-native-unistyles";
import { Box } from "../ui";

export default function BaseLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box full style={styles.container}>
      {children}
    </Box>
  )
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
}))