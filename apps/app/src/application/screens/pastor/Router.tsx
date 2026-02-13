import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Header from "./components/Header";
import DetailScreen from "./DetailScreen";
import HomeScreen from "./HomeScreen";
import { PastorStackParamList } from "./navigation-types";
import SermonDetail from "./SermonDetail";
import TalkScreen from "./TalkScreen";
import TalkSermonScreen from "./TalkSermonScreen";
import UserScreen from "./UserScreen";

const Stack = createNativeStackNavigator<PastorStackParamList>();

export default function PastorRouter() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="home" component={HomeScreen} />
      <Stack.Screen
        name="user"
        component={UserScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen name="detail" component={DetailScreen} options={{
        headerShown: false,
      }} />
      <Stack.Screen 
        name="talk" 
        component={TalkScreen}
        options={{
          header: Header,
          headerShown: true,
        }}
      />
      <Stack.Screen 
        name="sermonDetail" 
        component={SermonDetail} 
        options={{
          header: Header,
          headerShown: true,
        }}
      />
      <Stack.Screen 
        name="talkSermon" 
        component={TalkSermonScreen}
        options={{
          header: Header,
          headerShown: true,
        }}
      />
    </Stack.Navigator>
  );
}
