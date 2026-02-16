import "dotenv/config";

const ENV = {
  STORYBOOK_ENABLED: process.env.EXPO_PUBLIC_STORYBOOK_ENABLED === "true",
  EAS_PROJECT_ID: process.env.EAS_PROJECT_ID,
  EAS_UPDATES_URL: process.env.EAS_UPDATES_URL,
  SCHEME: "churchpastor",
  IDENTIFIER: process.env.APP_IDENTIFIER,
  SLUG: "churchpastor",
  NAME: "churchpastor",
  ANDROID_KEYSTORE_PASSWORD: process.env.ANDROID_KEYSTORE_PASSWORD,
  ANDROID_KEY_ALIAS: process.env.ANDROID_KEY_ALIAS,
  ANDROID_KEY_PASSWORD: process.env.ANDROID_KEY_PASSWORD,
  APP_VERSION: "1.0.0",
  APP_BUILD_NUMBER: "10",
  EAS_RUNTIME_VERSION: "1.0.0",
};

const CI_PLUGINS = [
  [
    "@dexical/expo-store-signing",
    {
      storeFile: `/opt/app-ci/credentials/androidkey/${ENV.IDENTIFIER}.jks`,
      storePassword: ENV.ANDROID_KEYSTORE_PASSWORD,
      keyAlias: ENV.ANDROID_KEY_ALIAS,
      keyPassword: ENV.ANDROID_KEY_PASSWORD,
    },
  ],
];

module.exports = {
  expo: {
    owner: "zenithmaker",
    name: ENV.NAME,
    slug: ENV.SLUG,
    version: ENV.APP_VERSION,
    runtimeVersion: ENV.EAS_RUNTIME_VERSION,
    orientation: "portrait",
    icon: "./assets/common/icon.png",
    scheme: ENV.SCHEME,
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    extra: {
      storybookEnabled: ENV.STORYBOOK_ENABLED,
      eas: {
        projectId: ENV.EAS_PROJECT_ID,
      },
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: ENV.IDENTIFIER,
      scheme: ENV.SCHEME,
      buildNumber: ENV.APP_BUILD_NUMBER,
    },
    android: {
      adaptiveIcon: {
        icon: "./assets/common/adaptive-icon.png",
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      package: ENV.IDENTIFIER,
      scheme: ENV.SCHEME,
      versionCode: +ENV.APP_BUILD_NUMBER,
    },
    plugins: [
      [
        "expo-splash-screen",
        {
          image: "./assets/common/splash-icon.png",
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
      [
        "expo-font",
        {
          fonts: [
            {
              name: "Pretendard",
              path: "./assets/fonts/Pretendard-Regular.otf",
            },
            {
              name: "Pretendard-Bold",
              path: "./assets/fonts/Pretendard-Bold.otf",
            },
            {
              name: "Pretendard-Medium",
              path: "./assets/fonts/Pretendard-Medium.otf",
            },
            {
              name: "Pretendard-SemiBold",
              path: "./assets/fonts/Pretendard-SemiBold.otf",
            },
            {
              name: "Pretendard-Light",
              path: "./assets/fonts/Pretendard-Light.otf",
            },
            {
              name: "Pretendard-Thin",
              path: "./assets/fonts/Pretendard-Thin.otf",
            },
            {
              name: "Pretendard-ExtraLight",
              path: "./assets/fonts/Pretendard-ExtraLight.otf",
            },
            {
              name: "Pretendard-Black",
              path: "./assets/fonts/Pretendard-Black.otf",
            },
            {
              name: "Pretendard-ExtraBold",
              path: "./assets/fonts/Pretendard-ExtraBold.otf",
            },
            {
              name: "NanumNaMuJeongWeon",
              path: "./assets/fonts/NanumNaMuJeongWeon.ttf",
            },
          ],
        },
      ],
      ...(process.env.NODE_ENV === "production" ? CI_PLUGINS : []),
    ],
    experiments: {
      reactCompiler: true,
    },
    updates: {
      url: ENV.EAS_UPDATES_URL,
    },
  },
};
