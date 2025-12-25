import { useEffect } from "react"
import {
  clearChatMessages,
  selectChatMessages,
  selectChatMessagesError,
  selectChatMessagesStatus,
  setChatMessages,
  setChatMessagesChatId,
  setChatMessagesError,
  setChatMessagesStatus,
} from "@/store/chatMessagesSlice"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import type { ChatMessage } from "../Message"
import { auth } from "@/services/firebase"
import { markConversationRead, subscribeToChatMessages } from "@/services/chat"

type UseChatMessagesResult = {
  messages: ChatMessage[]
  isLoading: boolean
  error: string | null
}

export const useChatMessages = (chatId?: string): UseChatMessagesResult => {
  const dispatch = useAppDispatch()
  const messages = useAppSelector(selectChatMessages)
  const status = useAppSelector(selectChatMessagesStatus)
  const error = useAppSelector(selectChatMessagesError)
  const currentUserId = auth.currentUser?.uid

  useEffect(() => {
    if (!chatId || !currentUserId) {
      dispatch(clearChatMessages())
      return
    }

    dispatch(setChatMessagesStatus("loading"))
    dispatch(setChatMessagesError(null))
    dispatch(setChatMessagesChatId(chatId))
    dispatch(setChatMessages([]))

    const unsubscribe = subscribeToChatMessages(
      chatId,
      (items) => {
        const mapped: ChatMessage[] = items.map((message) => ({
          id: message.id,
          name: message.senderName,
          message: message.text,
          isOwn: message.senderId === currentUserId,
        }))

        dispatch(setChatMessages(mapped))
        dispatch(setChatMessagesStatus("succeeded"))
        dispatch(setChatMessagesError(null))
      },
      (loadError) => {
        dispatch(setChatMessagesStatus("failed"))
        dispatch(setChatMessagesError(loadError.message ?? "Failed to load messages."))
      }
    )

    return () => {
      unsubscribe()
    }
  }, [chatId, currentUserId, dispatch])

  useEffect(() => {
    if (!chatId || !currentUserId) {
      return
    }

    markConversationRead(currentUserId, chatId).catch(() => undefined)
  }, [chatId, currentUserId])

  return { messages, isLoading: status === "loading", error }
}
