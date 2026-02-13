import { NativeStackScreenProps } from "@react-navigation/native-stack";

export type DebugStackParamList = {
  debugHome: undefined;
};

export type DebugScreenProps = NativeStackScreenProps<DebugStackParamList, 'debugHome'>;
