import "react-native-get-random-values"
import { Stack } from "expo-router"
import { ThemeProvider } from "@/design-system/theme"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { Provider } from "react-redux"
import { store } from "@/store/store"

const StorybookEnabled = process.env.EXPO_PUBLIC_STORYBOOK_ENABLED === "true"

export const unstable_settings = {
  initialRouteName: StorybookEnabled ? "(storybook)/index" : "(pages)/index",
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Protected guard={StorybookEnabled}>
              <Stack.Screen name="(storybook)/index" />
            </Stack.Protected>

            <Stack.Screen name="(pages)/index" />
          </Stack>
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  )
}
