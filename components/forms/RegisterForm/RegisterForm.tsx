import { View, StyleSheet, Text } from "react-native"
import { EmailField } from "@/components/form-fields/EmailField"
import { PasswordField } from "@/components/form-fields/PasswordField"
import { NameField } from "@/components/form-fields/NameField"
import { Button } from "@/components/common/Button"
import { Typography } from "@/components/common/Typography"
import { FormProvider, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from "yup"

type RegisterFormState = {
  displayName: string
  email: string
  password: string
}

type RegisterFormProps = {
  onRegister?: (data: RegisterFormState) => void
  onLoginPress?: () => void
  isSubmitting?: boolean
  errorMessage?: string | null
}

const RegisterFormSchema = yup.object().shape({
  displayName: yup.string().required("Please write your name"),
  email: yup
    .string()
    .required("Please write your email")
    .test("email", "Please write valid email", (value) => /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(value)),
  password: yup.string().required("Please write your password"),
})

export const RegisterForm = ({ onRegister, onLoginPress, isSubmitting, errorMessage }: RegisterFormProps) => {
  const form = useForm<RegisterFormState>({
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
    },
    resolver: yupResolver(RegisterFormSchema),
  })

  return (
    <FormProvider {...form}>
      <View style={styles.loginSection}>
        <Typography name="h1" color="textPrimary">
          Create your account
        </Typography>
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <NameField name="displayName" />
            <EmailField name="email" />
            <PasswordField name="password" />
          </View>
          {errorMessage ? (
            <Typography name="body-s" color="danger">
              {errorMessage}
            </Typography>
          ) : null}
          <View style={styles.actionContainer}>
            <Button
              disabled={isSubmitting}
              onPress={form.handleSubmit((data) => {
                onRegister?.(data)
              })}
            >
              {isSubmitting ? "Creating..." : "Register"}
            </Button>
            <Text>
              <Typography name="body-s" color="textMuted">
                Already have an account?
              </Typography>{" "}
              <Typography name="action-m" color="accent" onPress={onLoginPress}>
                Login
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
  actionContainer: {
    alignItems: "center",
    rowGap: 16,
  },
})
