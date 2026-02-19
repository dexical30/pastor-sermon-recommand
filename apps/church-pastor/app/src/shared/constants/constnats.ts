import Constants from "expo-constants";

const constants = {
  isStorybookEnabled: Constants.expoConfig?.extra?.storybookEnabled === true,
};

export default constants;
