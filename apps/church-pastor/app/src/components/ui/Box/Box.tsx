import { FlexStyle, View, ViewProps } from "react-native";
import { StyleSheet } from "react-native-unistyles";

export interface BoxProps extends ViewProps {
  flex?: number;
  direction?: "column" | "row";
  center?: boolean;
  full?: boolean;
  align?: FlexStyle['alignItems'];
  justify?: FlexStyle['justifyContent'];
  gap?: number;
}

const Box = ({
  children,
  flex,
  direction,
  center,
  full,
  align,
  justify,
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
        align && { alignItems: align },
        justify && { justifyContent: justify },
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
