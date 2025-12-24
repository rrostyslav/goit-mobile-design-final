import { LoginForm } from "@/components/forms/LoginForm"
import { Image, View, StyleSheet, useWindowDimensions } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Typography } from "@/components/common/Typography"
import { useMemo, useState } from "react"
import { useTheme } from "@/design-system/theme"
import { getAuthErrorMessage, loginWithEmail } from "@/services/auth"

type LoginScreenProps = {
  onRegisterPress?: () => void
}

export const LoginScreen = ({ onRegisterPress }: LoginScreenProps) => {
  const { width, height } = useWindowDimensions()
  const isLandscape = width > height
  const { colors } = useTheme()
  const styles = useMemo(() => createStyles(colors), [colors])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleLogin = async ({ email, password }: { email: string; password: string }) => {
    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      await loginWithEmail(email, password)
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.container, isLandscape && styles.containerLandscape]}>
        <View style={[styles.welcomeImage, isLandscape && styles.welcomeImageLandscape]}>
          <Image source={require("../../../assets/welcome.png")} style={styles.welcomeImageAsset} />
        </View>
        <View style={[styles.formContainer, isLandscape && styles.formContainerLandscape]}>
          <LoginForm
            onLogin={handleLogin}
            onRegisterPress={onRegisterPress}
            isSubmitting={isSubmitting}
            errorMessage={errorMessage}
          />
          <View style={styles.sloganContainer}>
            <Typography name="body-s" color="textMuted">
              Connect faster. Chat smarter.
            </Typography>
          </View>
        </View>
      </View>
    </SafeAreaView>
  )
}

const createStyles = (colors: { background: string; surface: string }) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    containerLandscape: {
      flexDirection: "row",
    },
    welcomeImage: {
      height: "52%",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.surface,
      overflow: "hidden",
    },
    welcomeImageLandscape: {
      height: "100%",
      width: "45%",
    },
    welcomeImageAsset: {
      width: "100%",
      height: "100%",
      resizeMode: "cover",
    },
    formContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    formContainerLandscape: {
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    sloganContainer: {
      marginTop: "auto",
      paddingHorizontal: 24,
      paddingBottom: 24,
      alignItems: "center",
    },
  })
