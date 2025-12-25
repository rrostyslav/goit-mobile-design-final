import {
  get,
  onValue,
  orderByChild,
  push,
  query,
  ref,
  runTransaction,
  serverTimestamp,
  update,
} from "firebase/database"
import { database } from "@/services/firebase"

export type UserConversation = {
  id: string
  peerId: string
  peerName: string
  peerAvatarUrl?: string | null
  lastMessageText?: string | null
  lastMessageSenderId?: string | null
  lastMessageSenderName?: string | null
  updatedAt?: number | null
  unreadCount?: number | null
}

export type ChatMessageRecord = {
  id: string
  senderId: string
  senderName: string
  text: string
  createdAt?: number | null
}

export type PeerProfile = {
  uid: string
  displayName: string
  photoURL?: string | null
}

export const buildConversationId = (userAId: string, userBId: string) =>
  [userAId, userBId].sort().join("_")

export const subscribeToUserConversations = (
  userId: string,
  onUpdate: (items: UserConversation[]) => void,
  onError?: (error: Error) => void
) => {
  const conversationsRef = query(ref(database, `userConversations/${userId}`), orderByChild("updatedAt"))

  return onValue(
    conversationsRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate([])
        return
      }

      const items: UserConversation[] = []

      snapshot.forEach((childSnapshot) => {
        const value = childSnapshot.val() as Omit<UserConversation, "id">
        const id = childSnapshot.key

        if (!id || !value?.peerId || !value?.peerName) {
          return
        }

        items.push({
          id,
          peerId: value.peerId,
          peerName: value.peerName,
          peerAvatarUrl: value.peerAvatarUrl ?? null,
          lastMessageText: value.lastMessageText ?? null,
          lastMessageSenderId: value.lastMessageSenderId ?? null,
          lastMessageSenderName: value.lastMessageSenderName ?? null,
          updatedAt: value.updatedAt ?? null,
          unreadCount: value.unreadCount ?? 0,
        })
      })

      items.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
      onUpdate(items)
    },
    (error) => {
      onError?.(error)
    }
  )
}

export const subscribeToChatMessages = (
  conversationId: string,
  onUpdate: (items: ChatMessageRecord[]) => void,
  onError?: (error: Error) => void
) => {
  const messagesRef = query(ref(database, `messages/${conversationId}`), orderByChild("createdAt"))

  return onValue(
    messagesRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate([])
        return
      }

      const items: ChatMessageRecord[] = []

      snapshot.forEach((childSnapshot) => {
        const value = childSnapshot.val() as Omit<ChatMessageRecord, "id">
        const id = childSnapshot.key

        if (!id || !value?.senderId || !value?.text) {
          return
        }

        items.push({
          id,
          senderId: value.senderId,
          senderName: value.senderName ?? "Unknown",
          text: value.text,
          createdAt: value.createdAt ?? null,
        })
      })

      onUpdate(items)
    },
    (error) => {
      onError?.(error)
    }
  )
}

type EnsureConversationPayload = {
  conversationId: string
  currentUserId: string
  peer: PeerProfile
}

export const ensureConversationForUser = async ({
  conversationId,
  currentUserId,
  peer,
}: EnsureConversationPayload) => {
  const conversationRef = ref(database, `conversations/${conversationId}`)
  const userConversationRef = ref(database, `userConversations/${currentUserId}/${conversationId}`)
  const [conversationSnapshot, userConversationSnapshot] = await Promise.all([
    get(conversationRef),
    get(userConversationRef),
  ])
  const now = serverTimestamp()
  const updates: Record<string, unknown> = {
    [`conversations/${conversationId}/participants/${currentUserId}`]: true,
    [`conversations/${conversationId}/participants/${peer.uid}`]: true,
  }

  if (!conversationSnapshot.exists()) {
    updates[`conversations/${conversationId}/createdAt`] = now
  }

  updates[`conversations/${conversationId}/updatedAt`] = now
  updates[`userConversations/${currentUserId}/${conversationId}/peerId`] = peer.uid
  updates[`userConversations/${currentUserId}/${conversationId}/peerName`] = peer.displayName
  updates[`userConversations/${currentUserId}/${conversationId}/peerAvatarUrl`] = peer.photoURL ?? null

  if (!userConversationSnapshot.exists()) {
    updates[`userConversations/${currentUserId}/${conversationId}/updatedAt`] = now
    updates[`userConversations/${currentUserId}/${conversationId}/unreadCount`] = 0
  }

  await update(ref(database), updates)
}

type SendMessagePayload = {
  conversationId: string
  sender: PeerProfile
  receiver: PeerProfile
  text: string
}

export const sendMessage = async ({ conversationId, sender, receiver, text }: SendMessagePayload) => {
  const now = serverTimestamp()
  const messageRef = push(ref(database, `messages/${conversationId}`))

  if (!messageRef.key) {
    throw new Error("Failed to create a message id.")
  }

  const updates: Record<string, unknown> = {}
  const message = {
    senderId: sender.uid,
    senderName: sender.displayName,
    text,
    createdAt: now,
  }

  const conversationSnapshot = await get(ref(database, `conversations/${conversationId}`))

  updates[`messages/${conversationId}/${messageRef.key}`] = message
  updates[`conversations/${conversationId}/participants/${sender.uid}`] = true
  updates[`conversations/${conversationId}/participants/${receiver.uid}`] = true
  updates[`conversations/${conversationId}/updatedAt`] = now
  updates[`conversations/${conversationId}/lastMessageText`] = text
  updates[`conversations/${conversationId}/lastMessageSenderId`] = sender.uid
  updates[`conversations/${conversationId}/lastMessageSenderName`] = sender.displayName

  if (!conversationSnapshot.exists()) {
    updates[`conversations/${conversationId}/createdAt`] = now
  }

  updates[`userConversations/${sender.uid}/${conversationId}/peerId`] = receiver.uid
  updates[`userConversations/${sender.uid}/${conversationId}/peerName`] = receiver.displayName
  updates[`userConversations/${sender.uid}/${conversationId}/peerAvatarUrl`] = receiver.photoURL ?? null
  updates[`userConversations/${sender.uid}/${conversationId}/lastMessageText`] = text
  updates[`userConversations/${sender.uid}/${conversationId}/lastMessageSenderId`] = sender.uid
  updates[`userConversations/${sender.uid}/${conversationId}/lastMessageSenderName`] = sender.displayName
  updates[`userConversations/${sender.uid}/${conversationId}/updatedAt`] = now
  updates[`userConversations/${sender.uid}/${conversationId}/unreadCount`] = 0

  updates[`userConversations/${receiver.uid}/${conversationId}/peerId`] = sender.uid
  updates[`userConversations/${receiver.uid}/${conversationId}/peerName`] = sender.displayName
  updates[`userConversations/${receiver.uid}/${conversationId}/peerAvatarUrl`] = sender.photoURL ?? null
  updates[`userConversations/${receiver.uid}/${conversationId}/lastMessageText`] = text
  updates[`userConversations/${receiver.uid}/${conversationId}/lastMessageSenderId`] = sender.uid
  updates[`userConversations/${receiver.uid}/${conversationId}/lastMessageSenderName`] = sender.displayName
  updates[`userConversations/${receiver.uid}/${conversationId}/updatedAt`] = now

  await update(ref(database), updates)
  await runTransaction(
    ref(database, `userConversations/${receiver.uid}/${conversationId}/unreadCount`),
    (current) => (typeof current === "number" ? current + 1 : 1)
  )
}

export const markConversationRead = async (userId: string, conversationId: string) => {
  await update(ref(database, `userConversations/${userId}/${conversationId}`), {
    unreadCount: 0,
    lastReadAt: serverTimestamp(),
  })
}

export const getConversationPeerId = async (userId: string, conversationId: string) => {
  const snapshot = await get(ref(database, `userConversations/${userId}/${conversationId}/peerId`))
  return snapshot.val() as string | null
}
