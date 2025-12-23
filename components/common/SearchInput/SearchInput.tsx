import { TextInput, View, StyleSheet, TextInputProps } from "react-native"
import { useMemo } from "react"
import { useTheme } from "@/design-system/theme"

export type SearchInputProps = TextInputProps

export const SearchInput = ({ value, onChangeText, placeholder = "Search", ...rest }: SearchInputProps) => {
  const { colors } = useTheme()
  const styles = useMemo(() => createStyles(colors), [colors])

  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textPlaceholder}
        style={styles.input}
        autoCorrect={false}
        autoCapitalize="none"
        {...rest}
      />
    </View>
  )
}

const createStyles = (colors: { surfaceMuted: string; textPrimary: string }) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surfaceMuted,
      borderRadius: 999,
      paddingHorizontal: 16,
      height: 48,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: colors.textPrimary,
    },
  })
