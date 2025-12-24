import { useEffect } from "react"
import {
  clearChatMessages,
  loadChatMessages,
  selectChatMessages,
  selectChatMessagesChatId,
  selectChatMessagesError,
  selectChatMessagesStatus,
} from "@/store/chatMessagesSlice"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import type { ChatMessage } from "../Message"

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
  const currentChatId = useAppSelector(selectChatMessagesChatId)

  useEffect(() => {
    if (!chatId) {
      dispatch(clearChatMessages())
      return
    }

    if (status === "idle" || chatId !== currentChatId) {
      dispatch(loadChatMessages(chatId))
    }
  }, [chatId, currentChatId, dispatch, status])

  return { messages, isLoading: status === "loading", error }
}
