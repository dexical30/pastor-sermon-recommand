import "@components/unistyle/configure";
import type { Preview } from "@storybook/react-native";
import { Page } from "@ui";
import React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
  decorators: [
    (Story) => (
      <SafeAreaProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <KeyboardProvider>
            <Page>
              <Story />
            </Page>
          </KeyboardProvider>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    ),
  ],
};

export default preview;
