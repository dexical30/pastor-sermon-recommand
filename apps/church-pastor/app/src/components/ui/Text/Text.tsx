import { Text as RNText, TextProps as RNTextProps } from "react-native";
import { StyleSheet, UnistylesVariants } from "react-native-unistyles";

export interface TextProps extends RNTextProps, UnistyleProps {}

const Text = ({ type, fontFamily, style, ...props }: TextProps) => {
  styles.useVariants({ type, fontFamily });

  return <RNText {...props} style={[styles.text, style]} />;
};

export default Text;

type UnistyleProps = UnistylesVariants<typeof styles>;

export const styles = StyleSheet.create((theme) => ({
  text: {
    variants: {
      type: {
        h1: theme.text.h1,
        h2: theme.text.h2,
        h3: theme.text.h3,
        h4: theme.text.h4,
        body: theme.text.body,
        caption: theme.text.caption,
        default: theme.text.body,
      },
      fontFamily: {
        default: {
          fontFamily: theme.text.fontFamily.default,
        },
        verse: {
          fontFamily: theme.text.fontFamily.verse,
        },
      },
    },
  },
}));
