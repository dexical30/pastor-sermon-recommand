import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AuthRouter from "./auth/Router";
import DebugRouter from "./debug/Router";
import type { RootStackParamList } from "./navigation-types";
import PastorRouter from "./pastor/Router";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function Router() {
  return (
    <Stack.Navigator initialRouteName="debug" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="debug" component={DebugRouter} />
      <Stack.Screen name="auth" component={AuthRouter} />
      <Stack.Screen name="pastor" component={PastorRouter} />
    </Stack.Navigator>
  );
}
