import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TalkPastorHeader, TalkSermonHeader } from "./components/Header";
import DetailScreen from "./DetailScreen";
import HomeScreen from "./HomeScreen";
import { PastorStackParamList } from "./navigation-types";
import SermonDetail from "./SermonDetail";
import TalkScreen from "./TalkScreen";
import TalkSermonScreen from "./TalkSermonScreen";

const Stack = createNativeStackNavigator<PastorStackParamList>();

export default function PastorRouter() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="home" component={HomeScreen} />
      <Stack.Screen name="detail" component={DetailScreen} options={{
        header: () => null,
        headerShown: false,
      }} />
      <Stack.Screen 
        name="talk" 
        component={TalkScreen}
        options={{
          header: TalkPastorHeader,
          headerShown: true,
        }}
      />
      <Stack.Screen name="sermonDetail" component={SermonDetail} options={{
        header: () => null,
        headerShown: false,
      }} />
      <Stack.Screen 
        name="talkSermon" 
        component={TalkSermonScreen}
        options={{
          header: TalkSermonHeader,
          headerShown: true,
        }}
      />
    </Stack.Navigator>
  );
}
