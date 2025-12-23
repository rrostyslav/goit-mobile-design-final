import { StyleSheet, TouchableOpacity, View, Image } from "react-native"
import { memo, useMemo } from "react"
import { useTheme } from "@/design-system/theme"
import { Typography } from "@/components/common/Typography"

export type ChatListRowProps = {
  username: string
  userImageUrl?: string
  lastMessage: string
  unreadCount?: number
  onPress?: () => void
}

export const ChatListRow = memo(
  ({ username, userImageUrl, lastMessage, unreadCount = 0, onPress }: ChatListRowProps) => {
    const { colors } = useTheme()
    const styles = useMemo(() => createStyles(colors), [colors])

    return (
      <TouchableOpacity style={styles.container} onPress={onPress}>
        <Image source={require("../../../../assets/user-image-placeholder.png")} style={styles.avatar} />
        <View style={styles.body}>
          <Typography name="h5" color="textPrimary">
            {username}
          </Typography>
          <Typography name="body-s" color="textMuted" numberOfLines={2} ellipsizeMode="tail">
            {lastMessage}
          </Typography>
        </View>
        <View>
          {Boolean(unreadCount) && (
            <View style={styles.unreadCounter}>
              <Typography name="caption-m" color="textInverse">
                {unreadCount}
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
