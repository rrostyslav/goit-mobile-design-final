import { LayoutChangeEvent, Pressable, StyleSheet, View, useColorScheme } from "react-native"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Typography } from "@/components/common/Typography"
import { ThemePreference, useTheme } from "@/design-system/theme"
import type { ThemeMode } from "@/design-system/colors"
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated"
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg"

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
  const [buttonSize, setButtonSize] = useState({ width: 0, height: 0 })
  const flow = useSharedValue(0)

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    setButtonSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
  }, [])

  useEffect(() => {
    if (!buttonSize.width || !buttonSize.height) {
      return
    }

    flow.value = 0
    flow.value = withRepeat(withTiming(1, { duration: 6000, easing: Easing.linear }), -1, false)
  }, [buttonSize.height, buttonSize.width, flow])

  const gradientAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(flow.value, [0, 1], [0, -buttonSize.width]) }],
  }))

  return (
    <View pointerEvents="box-none" style={styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={() => setPreference(getNextPreference(preference, systemMode))}
        onLayout={handleLayout}
      >
        {buttonSize.width > 0 && buttonSize.height > 0 && (
          <View pointerEvents="none" style={styles.gradientClip}>
            <Animated.View
              style={[
                styles.gradient,
                gradientAnimatedStyle,
                { width: buttonSize.width * 2, height: buttonSize.height },
              ]}
            >
              <Svg width={buttonSize.width * 2} height={buttonSize.height}>
                <Defs>
                  <LinearGradient id="themeToggleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <Stop offset="0%" stopColor={colors.surface} />
                    <Stop offset="50%" stopColor={colors.accentSoft} />
                    <Stop offset="100%" stopColor={colors.surface} />
                  </LinearGradient>
                </Defs>
                <Rect
                  x="0"
                  y="0"
                  width={buttonSize.width * 2}
                  height={buttonSize.height}
                  fill="url(#themeToggleGradient)"
                />
              </Svg>
            </Animated.View>
          </View>
        )}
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
      position: "relative",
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
    gradientClip: {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
      borderRadius: 999,
      overflow: "hidden",
    },
    gradient: {
      position: "absolute",
      top: 0,
      left: 0,
    },
    indicator: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
  })
