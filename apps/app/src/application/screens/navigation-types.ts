import { NavigatorScreenParams } from "@react-navigation/native";
import { AuthStackParamList } from "./auth/navigation-types";
import { DebugStackParamList } from "./debug/navigation-types";
import { PastorStackParamList } from "./pastor/navigation-types";

export type RootStackParamList = {
  debug: NavigatorScreenParams<DebugStackParamList>;
  auth: NavigatorScreenParams<AuthStackParamList>;
  pastor: NavigatorScreenParams<PastorStackParamList>;
};

