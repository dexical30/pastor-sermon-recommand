import { registerRootComponent } from "expo";
import App from "./application/App";
import constants from "./shared/constants/constnats";

let AppEntryPoint = App;

/**
 * storybook 모드인 경우 스토리북 앱을 사용
 * 그 외의 경우 앱 앱을 사용
 */
if (constants.isStorybookEnabled) {
  AppEntryPoint = require("../.rnstorybook").default;
}

registerRootComponent(AppEntryPoint);
