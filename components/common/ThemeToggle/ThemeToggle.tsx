import { Pressable, StyleSheet, View, useColorScheme } from "react-native"
import { useMemo } from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Typography } from "@/components/common/Typography"
import { ThemePreference, useTheme } from "@/design-system/theme"
import type { ThemeMode } from "@/design-system/colors"

const preferenceLabels: Record<ThemePreference, string> = {
  system: "Auto",
  light: "Light",
  dark: "Dark",
}

const getNextPreference = (current: ThemePreference, systemMode: ThemeMode) => {
  if (current === "system") {
    return systemMode === "dark" ? "light" : "dark"
  }

  if (current === "light") {
    return systemMode === "dark" ? "dark" : "system"
  }

  return systemMode === "dark" ? "system" : "light"
}

export const ThemeToggle = () => {
  const { colors, preference, setPreference } = useTheme()
  const systemScheme = useColorScheme()
  const systemMode: ThemeMode = systemScheme === "dark" ? "dark" : "light"
  const insets = useSafeAreaInsets()
  const styles = useMemo(() => createStyles(colors, insets.top), [colors, insets.top])
  const label = `Theme: ${preferenceLabels[preference]}`

  return (
    <View pointerEvents="box-none" style={styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={() => setPreference(getNextPreference(preference, systemMode))}
      >
        <View style={styles.indicator} />
        <Typography name="caption-m" color="textPrimary">
          {label}
        </Typography>
      </Pressable>
    </View>
  )
}

const createStyles = (colors: { accent: string; border: string; surface: string }, insetTop: number) =>
  StyleSheet.create({
    wrapper: {
      position: "absolute",
      top: insetTop + 12,
      right: 16,
      zIndex: 20,
    },
    button: {
      flexDirection: "row",
      alignItems: "center",
      columnGap: 8,
      paddingHorizontal: 12,
      height: 32,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "#000000",
      shadowOpacity: 0.12,
      shadowOffset: { width: 0, height: 6 },
      shadowRadius: 12,
      elevation: 6,
    },
    buttonPressed: {
      transform: [{ scale: 0.98 }],
    },
    indicator: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
  })
