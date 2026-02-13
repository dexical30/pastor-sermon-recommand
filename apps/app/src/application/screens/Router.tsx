import {
  NavigationContainer,
  NavigationContainerRef,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { getAccessToken } from "@shared/auth/storage";
import { useCallback, useRef } from "react";
import AuthRouter from "./auth/Router";
import DebugRouter from "./debug/Router";
import type { RootStackParamList } from "./navigation-types";
import PastorRouter from "./pastor/Router";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function Router() {
  const navigationRef =
    useRef<NavigationContainerRef<RootStackParamList>>(null);

  const onReady = useCallback(() => {
    const initializeRoute = async () => {
      const accessToken = await getAccessToken();

      if (accessToken) {
        navigationRef.current?.reset({
          index: 0,
          routes: [
            {
              name: "pastor",
              params: { screen: "detail", params: { pastorId: 1 } },
            },
          ],
        });
        return;
      }

      navigationRef.current?.reset({
        index: 0,
        routes: [{ name: "auth", params: { screen: "login" } }],
      });
    };

    void initializeRoute();
  }, []);

  return (
    <NavigationContainer ref={navigationRef} onReady={onReady}>
      <Stack.Navigator
        initialRouteName="auth"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="debug" component={DebugRouter} />
        <Stack.Screen name="auth" component={AuthRouter} />
        <Stack.Screen name="pastor" component={PastorRouter} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
