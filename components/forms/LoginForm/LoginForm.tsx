import { View, StyleSheet, Text } from "react-native"
import { EmailField } from "@/components/form-fields/EmailField"
import { PasswordField } from "@/components/form-fields/PasswordField"
import { Button } from "@/components/common/Button"
import { Typography } from "@/components/common/Typography"
import { FormProvider, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from "yup"

type LoginFormState = {
  email: string
  password: string
}

type LoginFormProps = {
  onLogin?: (data: LoginFormState) => void
  onRegisterPress?: () => void
  isSubmitting?: boolean
  errorMessage?: string | null
}

const LoginFormSchema = yup.object().shape({
  email: yup
    .string()
    .required("Please write your email")
    .test("email", "Please write valid email", (value) => /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(value)),
  password: yup.string().required("Please write your password"),
})

export const LoginForm = ({ onLogin, onRegisterPress, isSubmitting, errorMessage }: LoginFormProps) => {
  const form = useForm<LoginFormState>({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: yupResolver(LoginFormSchema),
  })

  return (
    <FormProvider {...form}>
      <View style={styles.loginSection}>
        <Typography name="h1" color="textPrimary">
          Welcome to Chat App!
        </Typography>
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <EmailField name="email" />
            <PasswordField name="password" />
            <Typography name="action-m" color="accent">
              Forgot password?
            </Typography>
          </View>
          {errorMessage ? (
            <Typography name="body-s" color="danger">
              {errorMessage}
            </Typography>
          ) : null}
          <View style={{ alignItems: "center", rowGap: 16 }}>
            <Button
              disabled={isSubmitting}
              onPress={form.handleSubmit((data) => {
                onLogin?.(data)
              })}
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </Button>
            <Text>
              <Typography name="body-s" color="textMuted">
                Not a member?
              </Typography>{" "}
              <Typography name="action-m" color="accent" onPress={onRegisterPress}>
                Register now
              </Typography>
            </Text>
          </View>
        </View>
      </View>
    </FormProvider>
  )
}

const styles = StyleSheet.create({
  loginSection: {
    flexDirection: "column",
    rowGap: 20,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  formContainer: {
    rowGap: 24,
  },
  inputContainer: {
    rowGap: 16,
  },
})
