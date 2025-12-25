import { ActivityIndicator, StyleSheet, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { SearchForm } from "@/components/forms/SearchForm"
import { ChatList, ChatListItem } from "./ChatList"
import { Typography } from "@/components/common/Typography"
import { useChatsList } from "./hooks"
import { useMemo, useCallback, useState } from "react"
import { useTheme } from "@/design-system/theme"
import { useUserSearch } from "./hooks/useUserSearch"
import { auth } from "@/services/firebase"
import { buildConversationId, ensureConversationForUser } from "@/services/chat"

type ChatsListScreenProps = {
  onChatPress?: (chat: ChatListItem) => void
}

export const ChatsListScreen = ({ onChatPress }: ChatsListScreenProps) => {
  const { chatList, isLoading, error } = useChatsList()
  const { results, isSearching, error: searchError, search, clear } = useUserSearch()
  const [searchQuery, setSearchQuery] = useState("")
  const { colors } = useTheme()
  const styles = useMemo(() => createStyles(colors), [colors])
  const currentUserId = auth.currentUser?.uid
  const isSearchActive = searchQuery.trim().length > 0

  const searchResults = useMemo<ChatListItem[]>(() => {
    if (!currentUserId) {
      return []
    }

    return results.map((user) => ({
      id: buildConversationId(currentUserId, user.uid),
      participantId: user.uid,
      username: user.displayName,
      userImageUrl: user.photoURL ?? undefined,
      lastMessage: "Start the conversation",
      unreadCount: 0,
    }))
  }, [currentUserId, results])

  const handleSearch = useCallback(
    (value: string) => {
      setSearchQuery(value)

      if (!value.trim()) {
        clear()
        return
      }

      search(value)
    },
    [clear, search]
  )

  const handleSearchResultPress = useCallback(
    async (chat: ChatListItem) => {
      if (!currentUserId || !chat.participantId) {
        return
      }

      try {
        await ensureConversationForUser({
          conversationId: chat.id,
          currentUserId,
          peer: {
            uid: chat.participantId,
            displayName: chat.username,
            photoURL: chat.userImageUrl ?? null,
          },
        })
      } catch {
        // Best-effort; chat can still be opened and created on send.
      }

      onChatPress?.(chat)
      setSearchQuery("")
      clear()
    },
    [clear, currentUserId, onChatPress]
  )

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.searchContainer}>
          <SearchForm
            onSearch={handleSearch}
          />
        </View>
        {isSearchActive ? (
          <>
            {isSearching && (
              <View style={styles.status}>
                <ActivityIndicator size="large" color={colors.accent} />
                <Typography name="body-s" color="textMuted">
                  Searching users...
                </Typography>
              </View>
            )}
            {searchError && (
              <View style={styles.error}>
                <Typography name="body-s" color="danger">
                  {searchError}
                </Typography>
              </View>
            )}
            {!isSearching && !searchError && searchResults.length === 0 && (
              <View style={styles.emptyState}>
                <Typography name="body-s" color="textMuted">
                  No users found.
                </Typography>
              </View>
            )}
            {!isSearching && !searchError && searchResults.length > 0 && (
              <ChatList list={searchResults} onChatPress={handleSearchResultPress} />
            )}
          </>
        ) : (
          <>
            {isLoading && (
              <View style={styles.status}>
                <ActivityIndicator size="large" color={colors.accent} />
                <Typography name="body-s" color="textMuted">
                  Loading chats...
                </Typography>
              </View>
            )}
            {error && (
              <View style={styles.error}>
                <Typography name="body-s" color="danger">
                  {error}
                </Typography>
              </View>
            )}
            {!isLoading && <ChatList list={chatList} onChatPress={onChatPress} />}
          </>
        )}
      </View>
    </SafeAreaView>
  )
}

const createStyles = (colors: {
  background: string
  dangerBorder: string
  dangerSoft: string
}) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flex: 1,
      rowGap: 10,
      paddingTop: 0,
      paddingBottom: 8,
      backgroundColor: colors.background,
    },
    searchContainer: {
      paddingHorizontal: 16,
      paddingTop: 0,
    },
    status: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      columnGap: 10,
    },
    emptyState: {
      alignItems: "center",
      paddingVertical: 16,
    },
    error: {
      marginHorizontal: 16,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
      backgroundColor: colors.dangerSoft,
      alignItems: "center",
    },
  })
