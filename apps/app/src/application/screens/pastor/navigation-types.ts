import { NativeStackScreenProps } from "@react-navigation/native-stack";

export type PastorStackParamList = {
  home: undefined;
  user: {
    pastorId: number;
  };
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

export type HomeScreenProps = NativeStackScreenProps<PastorStackParamList, 'home'>;
export type UserScreenProps = NativeStackScreenProps<PastorStackParamList, 'user'>;
export type DetailScreenProps = NativeStackScreenProps<PastorStackParamList, 'detail'>;
export type TalkScreenProps = NativeStackScreenProps<PastorStackParamList, 'talk'>;
export type SermonDetailScreenProps = NativeStackScreenProps<PastorStackParamList, 'sermonDetail'>;
export type TalkSermonScreenProps = NativeStackScreenProps<PastorStackParamList, 'talkSermon'>;
