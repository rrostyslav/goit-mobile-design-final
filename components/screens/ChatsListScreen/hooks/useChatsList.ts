import { useEffect } from "react"
import {
  clearChatsList,
  selectChatsList,
  selectChatsListError,
  selectChatsListStatus,
  setChatsList,
  setChatsListError,
  setChatsListStatus,
} from "@/store/chatsListSlice"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import type { ChatListItem } from "../ChatList"
import { auth } from "@/services/firebase"
import { subscribeToUserConversations } from "@/services/chat"

type UseChatsListResult = {
  chatList: ChatListItem[]
  isLoading: boolean
  error: string | null
}

export const useChatsList = (): UseChatsListResult => {
  const dispatch = useAppDispatch()
  const chatList = useAppSelector(selectChatsList)
  const status = useAppSelector(selectChatsListStatus)
  const error = useAppSelector(selectChatsListError)
  const userId = auth.currentUser?.uid

  useEffect(() => {
    if (!userId) {
      dispatch(clearChatsList())
      return
    }

    dispatch(setChatsListStatus("loading"))
    dispatch(setChatsListError(null))

    const unsubscribe = subscribeToUserConversations(
      userId,
      (items) => {
        const mapped: ChatListItem[] = items.map((item) => {
          const lastMessageText = item.lastMessageText?.trim()
          const senderLabel =
            item.lastMessageSenderId === userId ? "You" : item.lastMessageSenderName ?? item.peerName

          return {
            id: item.id,
            participantId: item.peerId,
            username: item.peerName,
            userImageUrl: item.peerAvatarUrl ?? undefined,
            lastMessage: lastMessageText ? `${senderLabel}: ${lastMessageText}` : "Start the conversation",
            unreadCount: item.unreadCount ?? 0,
          }
        })

        dispatch(setChatsList(mapped))
        dispatch(setChatsListStatus("succeeded"))
        dispatch(setChatsListError(null))
      },
      (loadError) => {
        dispatch(setChatsListStatus("failed"))
        dispatch(setChatsListError(loadError.message ?? "Failed to load chats."))
      }
    )

    return () => {
      unsubscribe()
    }
  }, [dispatch, userId])

  return { chatList, isLoading: status === "loading", error }
}
