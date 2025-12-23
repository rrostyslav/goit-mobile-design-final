import { StyleSheet, TouchableOpacity, TouchableOpacityProps } from "react-native"
import { Typography } from "../Typography"
import { useMemo } from "react"
import { useTheme } from "@/design-system/theme"

type ButtonProps = {
  children: string
} & TouchableOpacityProps

export const Button = ({ children, ...rest }: ButtonProps) => {
  const { colors } = useTheme()
  const styles = useMemo(() => createStyles(colors), [colors])

  return (
    <TouchableOpacity style={styles.container} {...rest}>
      <Typography name="action-m" color="textInverse">
        {children}
      </Typography>
    </TouchableOpacity>
  )
}

const createStyles = (colors: { accent: string }) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.accent,
      height: 48,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 12,
      alignSelf: "stretch",
    },
  })
