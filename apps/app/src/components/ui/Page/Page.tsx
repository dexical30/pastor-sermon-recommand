import { StyleSheet } from "react-native-unistyles";
import { Box, BoxProps } from "../Box";

export interface PageProps extends BoxProps {}

export default function Page({ children, style, ...props }: PageProps) {
  return (
    <Box full style={[styles.container, style]} {...props}>
      {children}
    </Box>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
}));
