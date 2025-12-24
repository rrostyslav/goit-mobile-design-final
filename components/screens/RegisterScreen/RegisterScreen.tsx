import { RegisterForm } from "@/components/forms/RegisterForm"
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Typography } from "@/components/common/Typography"
import { useEffect, useMemo, useState } from "react"
import { useTheme } from "@/design-system/theme"
import { getAuthErrorMessage, registerWithEmail } from "@/services/auth"

type RegisterScreenProps = {
  onLoginPress?: () => void
}

export const RegisterScreen = ({ onLoginPress }: RegisterScreenProps) => {
  const { width, height } = useWindowDimensions()
  const isLandscape = width > height
  const { colors } = useTheme()
  const styles = useMemo(() => createStyles(colors), [colors])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false)

  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", () => {
      setIsKeyboardVisible(true)
    })
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      setIsKeyboardVisible(false)
    })

    return () => {
      showSubscription.remove()
      hideSubscription.remove()
    }
  }, [])

  const handleRegister = async ({
    displayName,
    email,
    password,
  }: {
    displayName: string
    email: string
    password: string
  }) => {
    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      await registerWithEmail({ displayName, email, password })
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.content, isLandscape && styles.containerLandscape]}>
            <View
              style={[
                styles.welcomeImage,
                isLandscape && styles.welcomeImageLandscape,
                isKeyboardVisible && !isLandscape && styles.welcomeImageKeyboard,
              ]}
            >
              <Image source={require("../../../assets/welcome.png")} style={styles.welcomeImageAsset} />
            </View>
            <View
              style={[
                styles.formContainer,
                isLandscape && styles.formContainerLandscape,
                isKeyboardVisible && !isLandscape && styles.formContainerKeyboard,
              ]}
            >
              <RegisterForm
                onRegister={handleRegister}
                onLoginPress={onLoginPress}
                isSubmitting={isSubmitting}
                errorMessage={errorMessage}
              />
              <View
                style={[
                  styles.sloganContainer,
                  isKeyboardVisible && !isLandscape && styles.sloganContainerHidden,
                ]}
              >
                <Typography name="body-s" color="textMuted">
                  Join the conversation today.
                </Typography>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    scrollContent: {
      flexGrow: 1,
    },
    content: {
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
    welcomeImageKeyboard: {
      height: 0,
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
    formContainerKeyboard: {
      justifyContent: "center",
      paddingVertical: 16,
    },
    sloganContainer: {
      marginTop: "auto",
      paddingHorizontal: 24,
      paddingBottom: 24,
      alignItems: "center",
    },
    sloganContainerHidden: {
      display: "none",
    },
  })
