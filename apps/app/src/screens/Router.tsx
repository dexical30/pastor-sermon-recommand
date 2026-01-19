import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AuthRouter from "./auth/Router";
import type { RootStackParamList } from "./navigation-types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function Router() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Auth" component={AuthRouter} />
    </Stack.Navigator>
  );
}
