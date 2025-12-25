import type { ChatListItem } from "./ChatList"
import type { UserConversation } from "@/services/chat"
import type { UserProfile } from "@/services/users"

export const mapConversationsToChatList = (
  items: UserConversation[],
  currentUserId: string,
  profiles: Record<string, UserProfile>
): ChatListItem[] =>
  items.map((item) => {
    const profile = item.peerId ? profiles[item.peerId] : undefined
    const lastMessageText = item.lastMessageText?.trim()
    const senderLabel =
      item.lastMessageSenderId === currentUserId ? "You" : item.lastMessageSenderName ?? item.peerName

    return {
      id: item.id,
      participantId: item.peerId,
      username: profile?.displayName ?? item.peerName,
      userImageUrl: profile?.photoURL ?? undefined,
      lastMessage: lastMessageText ? `${senderLabel}: ${lastMessageText}` : "Start the conversation",
      unreadCount: item.unreadCount ?? 0,
    }
  })
