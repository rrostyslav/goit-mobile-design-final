export type FirestoreUserDoc = {
  uid?: string
  displayName?: string | null
  email?: string | null
  photoURL?: string | null
  createdAt?: unknown
  updatedAt?: unknown
}

export type RtdbUserConversationRecord = {
  peerId?: string
  peerName?: string
  lastMessageText?: string | null
  lastMessageSenderId?: string | null
  lastMessageSenderName?: string | null
  updatedAt?: number | null
  unreadCount?: number | null
  lastReadAt?: number | null
}

export type RtdbMessageRecord = {
  senderId?: string
  senderName?: string
  text?: string
  createdAt?: number | null
}
