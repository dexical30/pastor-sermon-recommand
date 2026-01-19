// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require("expo/metro-config");
const {
  withStorybook,
} = require("@storybook/react-native/metro/withStorybook");
const path = require("path");

/** @type {import('expo/metro-config').MetroConfig} */
let config = getDefaultConfig(__dirname);

const workspaceRoot = path.resolve(__dirname, "../..");

config.watchFolders = [
  ...config.watchFolders,
  path.resolve(workspaceRoot, "packages"),
  path.resolve(workspaceRoot, "node_modules"),
];

config.resolver.nodeModulesPaths = [
  path.resolve(__dirname, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

// 워크스페이스 패키지의 소스 파일을 직접 사용하도록 설정
if (process.env.NODE_ENV === "development") {
  config.resolver.unstable_enablePackageExports = true;
  config.resolver.unstable_conditionNames = [
    "source", // exports의 "source" 필드 우선 사용
    "require",
    "import",
    "react-native",
  ];
}

console.log(
  "process.env.EXPO_PUBLIC_STORYBOOK_ENABLED",
  process.env.EXPO_PUBLIC_STORYBOOK_ENABLED
);
config = withStorybook(config, {
  enabled: process.env.EXPO_PUBLIC_STORYBOOK_ENABLED === "true",
  configPath: path.join(__dirname, "./.rnstorybook"),
});
module.exports = config;
