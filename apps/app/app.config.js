import 'dotenv/config';

const ENV = {
  STORYBOOK_ENABLED: process.env.EXPO_PUBLIC_STORYBOOK_ENABLED === "true",
  EAS_PROJECT_ID: process.env.EAS_PROJECT_ID,
  SCHEME: 'churchpastor',
  IDENTIFIER: 'com.zenithmaker.churchpastorapp',
  SLUG: 'churchpastor',
  NAME: 'churchpastor',
}

module.exports = {
  expo: {
    owner: "zenithmaker",
    name: ENV.NAME,
    slug: ENV.SLUG,
    version: "1.0.0",
    runtimeVersion: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: ENV.SCHEME,
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    extra: {
      storybookEnabled: ENV.STORYBOOK_ENABLED,
      "eas": {
        "projectId": ENV.EAS_PROJECT_ID
      }
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: ENV.IDENTIFIER,
      scheme: ENV.SCHEME,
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
      package: ENV.IDENTIFIER,
      scheme: ENV.SCHEME,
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
