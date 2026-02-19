import { createNativeStackNavigator } from "@react-navigation/native-stack";
import DebugScreen from "./DebugScreen";
import { DebugStackParamList } from "./navigation-types";

const Stack = createNativeStackNavigator<DebugStackParamList>();

export default function DebugRouter() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="debugHome" component={DebugScreen} options={{ title: "Debug Menu" }} />
    </Stack.Navigator>
  );
}
