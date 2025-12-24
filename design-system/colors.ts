export const lightColors = {
  accent: "#006FFD",
  accentSoft: "#CBE3FF",
  background: "#E0E0E0",
  surface: "#FFFFFF",
  surfaceMuted: "#F6F7F9",
  border: "#E6E8EC",
  borderStrong: "#C5C6CC",
  textPrimary: "#1C1C1E",
  textMuted: "#6B7280",
  textSubtle: "#9CA3AF",
  textPlaceholder: "#9A9AA0",
  textInverse: "#FFFFFF",
  danger: "#B00020",
  dangerBorder: "#F5C2C7",
  dangerSoft: "#FDECEC",
}

export type ColorName = keyof typeof lightColors
export type ThemeColors = Record<ColorName, string>
export type ThemeMode = "light" | "dark"

export const darkColors: ThemeColors = {
  accent: "#4B8BFF",
  accentSoft: "#1B3A6B",
  background: "#00001c",
  surface: "#161A22",
  surfaceMuted: "#1C212C",
  border: "#2A303B",
  borderStrong: "#3A4250",
  textPrimary: "#F1F5F9",
  textMuted: "#A7B0BE",
  textSubtle: "#7C8797",
  textPlaceholder: "#6B7484",
  textInverse: "#FFFFFF",
  danger: "#FF6B6B",
  dangerBorder: "#5B2A33",
  dangerSoft: "#3A1920",
}

export const colorThemes: Record<ThemeMode, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
}
export const colorNames = Object.keys(lightColors) as ColorName[]
