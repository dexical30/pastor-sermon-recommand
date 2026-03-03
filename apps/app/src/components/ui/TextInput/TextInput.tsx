import { forwardRef } from "react";
import {
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
} from "react-native";

export interface TextInputProps extends RNTextInputProps {}

const TextInput = forwardRef<RNTextInput, TextInputProps>(
  ({ ...props }, ref) => {
    return <RNTextInput ref={ref} {...props} />;
  }
);

TextInput.displayName = "TextInput";

export default TextInput;
