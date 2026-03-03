import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";

export type HomeTabParamList = {
  home: undefined;
  aiSearch: undefined;
  my: undefined;
};

export type HomeTabScreenProps<T extends keyof HomeTabParamList> = BottomTabScreenProps<HomeTabParamList, T>;
