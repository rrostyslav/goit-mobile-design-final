import { Controller, FormProvider, SubmitHandler, useForm } from "react-hook-form"
import { Pressable, StyleSheet, TextInput, View } from "react-native"
import * as yup from "yup"
import { yupResolver } from "@hookform/resolvers/yup"
import SendIcon from "@/assets/icons/send.svg"
import { useMemo } from "react"
import { useTheme } from "@/design-system/theme"

type ChatSendMessageFormProps = {
  onSubmit: (value: string) => void | Promise<void>
}

type ChatSendMessageFormState = {
  message: string
}

const ChatSendMessageSchema = yup.object().shape({
  message: yup.string().required(),
})

export const ChatSendMessageForm = ({ onSubmit }: ChatSendMessageFormProps) => {
  const { colors } = useTheme()
  const styles = useMemo(() => createStyles(colors), [colors])
  const form = useForm<ChatSendMessageFormState>({
    defaultValues: {
      message: "",
    },
    resolver: yupResolver(ChatSendMessageSchema),
  })

  const handleSubmit: SubmitHandler<ChatSendMessageFormState> = async ({ message }) => {
    const trimmed = message.trim()

    if (!trimmed) {
      return
    }

    try {
      await onSubmit(trimmed)
      form.reset()
    } catch {
      // Ignore send failures for now; keep input so user can retry.
    }
  }

  return (
    <FormProvider {...form}>
      <View style={styles.container}>
        <Controller
          control={form.control}
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                onChangeText={onChange}
                onBlur={onBlur}
                value={value}
                placeholder="Message"
                placeholderTextColor={colors.textPlaceholder}
              />
              <Pressable style={styles.sendButton} onPress={form.handleSubmit(handleSubmit)}>
                <SendIcon />
              </Pressable>
            </View>
          )}
          name="message"
        />
      </View>
    </FormProvider>
  )
}

const createStyles = (colors: {
  accent: string
  background: string
  border: string
  surface: string
  textPrimary: string
}) =>
  StyleSheet.create({
    container: {
      height: 72,
      justifyContent: "center",
      paddingHorizontal: 16,
      backgroundColor: colors.surface,
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.background,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      paddingVertical: 8,
      columnGap: 8,
    },
    input: {
      flex: 1,
      color: colors.textPrimary,
    },
    sendButton: {
      height: 32,
      width: 32,
      borderRadius: 16,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
  })
