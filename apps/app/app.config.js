module.exports = {
  expo: {
    name: "church-pastor-app",
    slug: "church-pastor-app",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "churchpastorapp",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    extra: {
      storybookEnabled: process.env.EXPO_PUBLIC_STORYBOOK_ENABLED === "true",
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.zenithmaker.churchpastorapp",
    },
    android: {
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/android-icon-foreground.png",
        backgroundImage: "./assets/images/android-icon-background.png",
        monochromeImage: "./assets/images/android-icon-monochrome.png",
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      package: "com.zenithmaker.expoapp",
    },
    plugins: [
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#ffffff",
          dark: {
            backgroundColor: "#000000",
          },
        },
      ],
      [
        "expo-dev-client",
        {
          launchMode: "most-recent",
        },
      ],
    ],
    experiments: {
      reactCompiler: true,
    },
  },
};
