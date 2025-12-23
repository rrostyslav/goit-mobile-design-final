import { View } from "react-native"
import { memo } from "react"
import { Typography } from "@/components/common/Typography"
import { useTheme } from "@/design-system/theme"

export type ChatMessage = {
  id: string
  name: string
  message: string
  isOwn: boolean
}

type MessageProps = {
  message: ChatMessage
  maxWidth: number
}

export const Message = memo(({ message, maxWidth }: MessageProps) => {
  const { colors } = useTheme()

  return (
    <View
      style={{
        alignItems: message.isOwn ? "flex-end" : "flex-start",
      }}
    >
      <View
        style={[
          {
            borderRadius: 20,
            paddingHorizontal: 16,
            paddingVertical: 12,
            rowGap: 4,
            minWidth: 100,
            maxWidth,
          },
          {
            backgroundColor: message.isOwn ? colors.accent : colors.surface,
          },
        ]}
      >
        <Typography name="h5" customColor={message.isOwn ? colors.accentSoft : colors.textMuted}>
          {message.name}
        </Typography>
        <Typography name="body-m" color={message.isOwn ? "textInverse" : "textPrimary"}>
          {message.message}
        </Typography>
      </View>
    </View>
  )
})
