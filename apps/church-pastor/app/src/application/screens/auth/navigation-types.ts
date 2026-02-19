import { NativeStackScreenProps } from "@react-navigation/native-stack";

export type AuthStackParamList = {
  login: undefined;
  signup: undefined;
};

export type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'login'>;
export type SignupScreenProps = NativeStackScreenProps<AuthStackParamList, 'signup'>;