import "@components/unistyle/configure";
import "@shared/api/client";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Router from "./screens/Router";

import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppReactQueryProvider from "./providers/app-react-query-provider";

SplashScreen.preventAutoHideAsync();

function App() {
  const [loaded, error] = useFonts({
    NanumNaMuJeongWeon: require("~assets/fonts/NanumNaMuJeongWeon.ttf"),
    "Pretendard-Regular": require("~assets/fonts/Pretendard-Regular.otf"),
    "Pretendard-Bold": require("~assets/fonts/Pretendard-Bold.otf"),
    "Pretendard-Medium": require("~assets/fonts/Pretendard-Medium.otf"),
    "Pretendard-SemiBold": require("~assets/fonts/Pretendard-SemiBold.otf"),
    "Pretendard-Light": require("~assets/fonts/Pretendard-Light.otf"),
    "Pretendard-Thin": require("~assets/fonts/Pretendard-Thin.otf"),
    "Pretendard-ExtraLight": require("~assets/fonts/Pretendard-ExtraLight.otf"),
    "Pretendard-Black": require("~assets/fonts/Pretendard-Black.otf"),
    "Pretendard-ExtraBold": require("~assets/fonts/Pretendard-ExtraBold.otf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardProvider>
          <AppReactQueryProvider>
            <Router />
          </AppReactQueryProvider>
        </KeyboardProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

export default App;
