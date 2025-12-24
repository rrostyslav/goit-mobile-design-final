import { FlatList, ListRenderItem, StyleSheet } from "react-native"
import { memo, useCallback, useMemo } from "react"
import { useTheme } from "@/design-system/theme"
import { ChatListRow, ChatListRowData } from "../ChatListRow"

export type ChatListItem = ChatListRowData

export type ChatListProps = {
  list: ChatListItem[]
  onChatPress?: (chat: ChatListItem) => void
}

export const ChatList = memo(({ list, onChatPress }: ChatListProps) => {
  const { colors } = useTheme()
  const styles = useMemo(() => createStyles(colors), [colors])

  const renderItem: ListRenderItem<ChatListItem> = useCallback(({ item }) => {
    return <ChatListRow {...item} onPress={onChatPress} />
  }, [onChatPress])

  return (
    <FlatList
      data={list}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={styles.container}
      style={styles.list}
    />
  )
})

const createStyles = (colors: { background: string }) =>
  StyleSheet.create({
    list: {
      flex: 1,
    },
    container: {
      paddingHorizontal: 16,
      paddingTop: 4,
      paddingBottom: 20,
      rowGap: 10,
      backgroundColor: colors.background,
    },
  })
