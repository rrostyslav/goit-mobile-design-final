import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  NavigationIndependentTree,
  type Theme,
} from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { LoginScreen } from "@/components/screens/LoginScreen"
import { RegisterScreen } from "@/components/screens/RegisterScreen"
import { DrawerNavigator } from "@/navigation/DrawerNavigator"
import type { RootStackParamList } from "@/types/navigation"
import { useEffect, useMemo, useState } from "react"
import { useTheme } from "@/design-system/theme"
import { ThemeToggle } from "@/components/common/ThemeToggle"
import { ActivityIndicator, StyleSheet, View } from "react-native"
import { onAuthStateChanged, type User } from "firebase/auth"
import { auth } from "@/services/firebase"

const RootStack = createNativeStackNavigator<RootStackParamList>()

export const RootNavigator = () => {
  const { colors, mode } = useTheme()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setIsLoading(false)
    })

    return unsubscribe
  }, [])

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    )
  }

  return (
    <NavigationIndependentTree>
      <View style={styles.container}>
        <NavigationContainer theme={navigationTheme}>
          <RootStack.Navigator screenOptions={{ headerShown: false }}>
            {user ? (
              <RootStack.Screen name="AppDrawer" component={DrawerNavigator} />
            ) : (
              <>
                <RootStack.Screen name="Login">
                  {({ navigation }) => (
                    <LoginScreen onRegisterPress={() => navigation.navigate("Register")} />
                  )}
                </RootStack.Screen>
                <RootStack.Screen name="Register">
                  {({ navigation }) => <RegisterScreen onLoginPress={() => navigation.goBack()} />}
                </RootStack.Screen>
              </>
            )}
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
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
})
