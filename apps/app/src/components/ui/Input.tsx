import { forwardRef } from "react";
import { TextInput, TextInputProps } from "react-native";

export interface InputProps extends TextInputProps {}

const Input = forwardRef<TextInput, InputProps>(({ ...props }, ref) => {
  return <TextInput ref={ref} {...props} />;
});

Input.displayName = "Input";

export default Input;
