import { NavigatorScreenParams } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "./auth/navigation-types";
import { DebugStackParamList } from "./debug/navigation-types";
import { HomeTabParamList } from "./home/navigation-types";

export type HomeStackParamList = {
  tabs: NavigatorScreenParams<HomeTabParamList> | undefined;
  detail: {
    pastorId: number;
  };
  talk: {
    pastorId: number;
  };
  sermonDetail: {
    sermonId: number;
  };
  talkSermon: {
    sermonId: number;
  };
};

export type RootStackParamList = {
  debug: NavigatorScreenParams<DebugStackParamList>;
  auth: NavigatorScreenParams<AuthStackParamList>;
  home: NavigatorScreenParams<HomeStackParamList>;
};

export type DetailScreenProps = NativeStackScreenProps<HomeStackParamList, "detail">;
export type TalkScreenProps = NativeStackScreenProps<HomeStackParamList, "talk">;
export type SermonDetailScreenProps = NativeStackScreenProps<HomeStackParamList, "sermonDetail">;
export type TalkSermonScreenProps = NativeStackScreenProps<HomeStackParamList, "talkSermon">;
