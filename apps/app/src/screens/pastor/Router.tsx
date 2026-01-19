import { createNativeStackNavigator } from "@react-navigation/native-stack";
import DetailScreen from "./DetailScreen";
import HomeScreen from "./HomeScreen";
import { PastorStackParamList } from "./navigation-types";
import TalkScreen from "./TalkScreen";


const Stack = createNativeStackNavigator<PastorStackParamList>();

export default function PastorRouter() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="home" component={HomeScreen} />
      <Stack.Screen name="detail" component={DetailScreen} />
      <Stack.Screen name="talk" component={TalkScreen} />
    </Stack.Navigator>
  );
}
