import { View, ViewProps } from "react-native";
import { StyleSheet } from "react-native-unistyles";

export interface BoxProps extends ViewProps {
  flex?: number;
  direction?: "column" | "row";
  center?: boolean;
  full?: boolean;
  gap?: number;
}

const Box = ({
  children,
  flex,
  direction,
  center,
  full,
  gap,
  style,
  ...props
}: BoxProps) => {
  return (
    <View
      style={[
        boxStyles.base,
        direction && boxStyles[direction],
        center && boxStyles.center,
        full && boxStyles.full,
        flex && { flex },
        gap && { gap },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
};

const boxStyles = StyleSheet.create({
  base: {},
  full: {
    flex: 1,
  },
  column: {
    flexDirection: "column",
  },
  row: {
    flexDirection: "row",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
});

export default Box;
