import { NavigationContainer } from "@react-navigation/native";
import { registerRootComponent } from "expo";
import constants from "./constants/constnats";
import Router from "./screens/Router";

function App() {
  return (
    <NavigationContainer>
      <Router />
    </NavigationContainer>
  );
}

let AppEntryPoint = App;

console.log("constants.isStorybookEnabled", constants.isStorybookEnabled);

if (constants.isStorybookEnabled) {
  AppEntryPoint = require("../.rnstorybook").default;
}

registerRootComponent(AppEntryPoint);
