import AsyncStorage from "@react-native-async-storage/async-storage"
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react"
import { useColorScheme } from "react-native"
import { colorThemes, ThemeColors, ThemeMode } from "@/design-system/colors"

const STORAGE_KEY = "themePreference"

export type ThemePreference = ThemeMode | "system"

type ThemeContextValue = {
  colors: ThemeColors
  mode: ThemeMode
  preference: ThemePreference
  setPreference: (preference: ThemePreference) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemScheme = useColorScheme()
  const [preference, setPreference] = useState<ThemePreference>("system")
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    let isActive = true

    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (!isActive || !value) return
        if (value === "light" || value === "dark" || value === "system") {
          setPreference(value)
        }
      })
      .finally(() => {
        if (isActive) {
          setIsReady(true)
        }
      })

    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    if (!isReady) return
    AsyncStorage.setItem(STORAGE_KEY, preference)
  }, [preference, isReady])

  const resolvedMode: ThemeMode =
    preference === "system" ? (systemScheme === "dark" ? "dark" : "light") : preference
  const colors = colorThemes[resolvedMode]

  const value = useMemo(
    () => ({
      colors,
      mode: resolvedMode,
      preference,
      setPreference,
    }),
    [colors, preference, resolvedMode],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider")
  }

  return context
}
