import { createNativeStackNavigator } from "@react-navigation/native-stack";
import DetailScreen from "./DetailScreen";
import HomeScreen from "./HomeScreen";
import TalkScreen from "./TalkScreen";

export type PastorStackParamList = {
  Home: undefined;
  Detail: undefined;
  Talk: undefined;
};

const Stack = createNativeStackNavigator<PastorStackParamList>();

export default function PastorRouter() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Detail" component={DetailScreen} />
      <Stack.Screen name="Talk" component={TalkScreen} />
    </Stack.Navigator>
  );
}
