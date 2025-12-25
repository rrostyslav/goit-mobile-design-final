import { StyleSheet, TouchableOpacity, View, Image } from "react-native"
import { memo, useCallback, useMemo } from "react"
import { useTheme } from "@/design-system/theme"
import { Typography } from "@/components/common/Typography"

const placeholderAvatar = require("../../../../assets/user-image-placeholder.png")

export type ChatListRowData = {
  id: string
  participantId?: string
  username: string
  userImageUrl?: string
  lastMessage: string
  unreadCount?: number
}

export type ChatListRowProps = ChatListRowData & {
  onPress?: (chat: ChatListRowData) => void
}

export const ChatListRow = memo(
  ({ id, participantId, username, userImageUrl, lastMessage, unreadCount = 0, onPress }: ChatListRowProps) => {
    const { colors } = useTheme()
    const styles = useMemo(() => createStyles(colors), [colors])
    const avatarSource = useMemo(
      () => (userImageUrl ? { uri: userImageUrl } : placeholderAvatar),
      [userImageUrl]
    )
    const chatPayload = useMemo(
      () => ({ id, participantId, username, userImageUrl, lastMessage, unreadCount }),
      [id, participantId, username, userImageUrl, lastMessage, unreadCount]
    )
    const unreadLabel = useMemo(() => (unreadCount ? String(unreadCount) : ""), [unreadCount])
    const handlePress = useCallback(() => {
      onPress?.(chatPayload)
    }, [chatPayload, onPress])

    // if (__DEV__) {
    //   console.log(`[ChatListRow] render ${id}`)
    // }

    return (
      <TouchableOpacity style={styles.container} onPress={handlePress}>
        <Image source={avatarSource} style={styles.avatar} />
        <View style={styles.body}>
          <Typography name="h5" color="textPrimary">
            {username}
          </Typography>
          <Typography name="body-s" color="textMuted" numberOfLines={2} ellipsizeMode="tail">
            {lastMessage}
          </Typography>
        </View>
        <View>
          {Boolean(unreadLabel) && (
            <View style={styles.unreadCounter}>
              <Typography name="caption-m" color="textInverse">
                {unreadLabel}
              </Typography>
            </View>
          )}
        </View>
      </TouchableOpacity>
    )
  }
)

const createStyles = (colors: { accent: string; border: string; surface: string }) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      columnGap: 12,
      alignItems: "center",
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
    },
    body: {
      flex: 1,
      flexDirection: "column",
    },
    unreadCounter: {
      borderRadius: 12,
      backgroundColor: colors.accent,
      width: 24,
      height: 24,
      justifyContent: "center",
      alignItems: "center",
    },
  })
