import { TextInput, StyleSheet, TextInputProps, View, BlurEvent, FocusEvent } from "react-native"
import { fontStyles } from "@/design-system/typography"
import { ReactNode, useMemo, useState } from "react"
import { useTheme } from "@/design-system/theme"

export type BaseInputProps = Omit<TextInputProps, "style"> & {
  leftAdornment?: ReactNode
  rightAdornment?: ReactNode
}
// "onFocus" | "onBlur" |
export const BaseInput = ({
  leftAdornment,
  rightAdornment,
  onFocus,
  onBlur,
  placeholderTextColor,
  ...rest
}: BaseInputProps) => {
  const [isFocused, setIsFocused] = useState(false)
  const { colors } = useTheme()
  const styles = useMemo(() => createStyles(colors), [colors])

  const handleFocus = (e: FocusEvent) => {
    setIsFocused(true)

    if (onFocus) {
      onFocus(e)
    }
  }

  const handleBlur = (e: BlurEvent) => {
    setIsFocused(false)

    if (onBlur) {
      onBlur(e)
    }
  }

  return (
    <View
      style={StyleSheet.flatten([
        styles.container,
        { borderColor: isFocused ? colors.accent : colors.borderStrong },
      ])}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      {leftAdornment ? <View style={styles.adornment}>{leftAdornment}</View> : null}
      <TextInput
        {...rest}
        placeholderTextColor={placeholderTextColor ?? colors.textPlaceholder}
        style={{
          flex: 1,
          paddingHorizontal: 0,
          paddingVertical: 0,
          textAlign: "left",
          textAlignVertical: "center",
          outline: "none",
          color: colors.textPrimary,
          ...fontStyles["body-m"],
        }}
      />
      {rightAdornment ? <View style={styles.adornment}>{rightAdornment}</View> : null}
    </View>
  )
}

const createStyles = (colors: { borderStrong: string }) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      justifyContent: "center",
      paddingHorizontal: 16,
      borderColor: colors.borderStrong,
      borderWidth: 1,
      borderRadius: 12,
      height: 48,
    },
    adornment: { justifyContent: "center" },
  })
