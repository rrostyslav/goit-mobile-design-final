import { Text, TextProps } from "react-native"
import { baseFontStyles, fontStyles, TypographyName } from "@/design-system/typography"
import { ColorName } from "@/design-system/colors"
import { useTheme } from "@/design-system/theme"
import { StyleSheet } from "react-native"

type TypographyProps = {
  name: TypographyName
  color?: ColorName
  customColor?: string
  children: string | number
} & TextProps

export const Typography = ({ name, color, children, customColor, ...rest }: TypographyProps) => {
  const { colors } = useTheme()
  const resolvedColor = color ? colors[color] : customColor ? customColor : colors.textPrimary

  return (
    <Text
      style={StyleSheet.flatten([baseFontStyles.base, fontStyles[name], { color: resolvedColor }])}
      {...rest}
    >
      {children}
    </Text>
  )
}
