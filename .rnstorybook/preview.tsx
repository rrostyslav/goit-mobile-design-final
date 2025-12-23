import { withBackgrounds } from "@storybook/addon-ondevice-backgrounds"
import type { Preview } from "@storybook/react-native"
import { Platform } from "react-native"
import type { ComponentType } from "react"
import { ThemeProvider } from "../design-system/theme"

// fix for actions on web
if (Platform.OS === "web") {
  // @ts-ignore
  global.ProgressTransitionRegister = {}
  // @ts-ignore
  global.UpdatePropsManager = {}
}

const withThemeProvider = (Story: ComponentType) => (
  <ThemeProvider>
    <Story />
  </ThemeProvider>
)

const preview: Preview = {
  decorators: [withThemeProvider, withBackgrounds],

  parameters: {
    backgrounds: {
      default: "plain",
      values: [
        { name: "plain", value: "white" },
        { name: "warm", value: "hotpink" },
        { name: "cool", value: "deepskyblue" },
      ],
    },
    actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
}

export default preview
