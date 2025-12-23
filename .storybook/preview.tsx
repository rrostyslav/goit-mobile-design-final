import type { ComponentType } from "react"
import type { Preview } from "@storybook/react-native"
import { ThemeProvider } from "../design-system/theme"

const withThemeProvider = (Story: ComponentType) => (
  <ThemeProvider>
    <Story />
  </ThemeProvider>
)

const preview: Preview = {
  decorators: [withThemeProvider],
  parameters: {
    // actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },

  tags: ["autodocs"],
}

export default preview
