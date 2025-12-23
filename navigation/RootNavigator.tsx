import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  NavigationIndependentTree,
  type Theme,
} from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { LoginScreen } from "@/components/screens/LoginScreen"
import { DrawerNavigator } from "@/navigation/DrawerNavigator"
import type { RootStackParamList } from "@/types/navigation"
import { useMemo } from "react"
import { useTheme } from "@/design-system/theme"
import { ThemeToggle } from "@/components/common/ThemeToggle"
import { StyleSheet, View } from "react-native"

const RootStack = createNativeStackNavigator<RootStackParamList>()

export const RootNavigator = () => {
  const { colors, mode } = useTheme()
  const navigationTheme = useMemo<Theme>(() => {
    const baseTheme = mode === "dark" ? DarkTheme : DefaultTheme

    return {
      ...baseTheme,
      dark: mode === "dark",
      colors: {
        ...baseTheme.colors,
        primary: colors.accent,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.accent,
      },
    }
  }, [colors, mode])

  return (
    <NavigationIndependentTree>
      <View style={styles.container}>
        <NavigationContainer theme={navigationTheme}>
          <RootStack.Navigator screenOptions={{ headerShown: false }}>
            <RootStack.Screen name="Login">
              {({ navigation }) => (
                <LoginScreen
                  onLogin={() => {
                    navigation.replace("AppDrawer")
                  }}
                />
              )}
            </RootStack.Screen>
            <RootStack.Screen name="AppDrawer" component={DrawerNavigator} />
          </RootStack.Navigator>
        </NavigationContainer>
        <ThemeToggle />
      </View>
    </NavigationIndependentTree>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
