import {
  NavigationContainer,
  NavigationContainerRef,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { getAccessToken } from "@shared/auth/storage";
import { useCallback, useRef } from "react";
import AuthFlowRouter from "./auth/Router";
import DebugRouter from "./debug/Router";
import HomeRouter from "./home/Router";
import Header from "./pastor/components/Header";
import DetailScreen from "./pastor/DetailScreen";
import SermonDetail from "./pastor/SermonDetail";
import TalkScreen from "./pastor/TalkScreen";
import TalkSermonScreen from "./pastor/TalkSermonScreen";
import type { HomeStackParamList, RootStackParamList } from "./navigation-types";

const Stack = createNativeStackNavigator<RootStackParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();

function AuthRouter() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="tabs" component={HomeRouter} options={{ headerShown: false }} />
      <HomeStack.Screen
        name="detail"
        component={DetailScreen}
        options={{
          headerShown: false,
        }}
      />
      <HomeStack.Screen
        name="talk"
        component={TalkScreen}
        options={{
          header: Header,
          headerShown: true,
        }}
      />
      <HomeStack.Screen
        name="sermonDetail"
        component={SermonDetail}
        options={{
          header: Header,
          headerShown: true,
        }}
      />
      <HomeStack.Screen
        name="talkSermon"
        component={TalkSermonScreen}
        options={{
          header: Header,
          headerShown: true,
        }}
      />
    </HomeStack.Navigator>
  );
}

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
              name: "home",
              params: { screen: "tabs", params: { screen: "home" } },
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
        <Stack.Screen name="auth" component={AuthFlowRouter} />
        <Stack.Screen name="home" component={AuthRouter} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
