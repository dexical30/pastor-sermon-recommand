import { NativeStackScreenProps } from "@react-navigation/native-stack";

export type PastorStackParamList = {
  home: undefined;
  detail: {
    sermonId: number;
  };
  talk: {
    sermonId: number;
  };
};

export type HomeScreenProps = NativeStackScreenProps<PastorStackParamList, 'home'>;
export type DetailScreenProps = NativeStackScreenProps<PastorStackParamList, 'detail'>;
export type TalkScreenProps = NativeStackScreenProps<PastorStackParamList, 'talk'>;