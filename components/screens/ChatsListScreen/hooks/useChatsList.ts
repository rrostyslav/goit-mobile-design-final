import { useCallback, useEffect, useRef } from "react"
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
import { subscribeToUserConversations, type UserConversation } from "@/services/chat"
import { fetchUserProfiles, type UserProfile } from "@/services/users"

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
  const profilesRef = useRef<Record<string, UserProfile>>({})
  const latestItemsRef = useRef<UserConversation[]>([])
  const isFetchingRef = useRef(false)
  const pendingIdsRef = useRef<Set<string>>(new Set())

  const applyProfiles = useCallback(
    (items: UserConversation[]) => {
      const mapped: ChatListItem[] = items.map((item) => {
        const profile = item.peerId ? profilesRef.current[item.peerId] : undefined
        const lastMessageText = item.lastMessageText?.trim()
        const senderLabel =
          item.lastMessageSenderId === userId ? "You" : item.lastMessageSenderName ?? item.peerName

        return {
          id: item.id,
          participantId: item.peerId,
          username: profile?.displayName ?? item.peerName,
          userImageUrl: profile?.photoURL ?? item.peerAvatarUrl ?? undefined,
          lastMessage: lastMessageText ? `${senderLabel}: ${lastMessageText}` : "Start the conversation",
          unreadCount: item.unreadCount ?? 0,
        }
      })

      dispatch(setChatsList(mapped))
      dispatch(setChatsListStatus("succeeded"))
      dispatch(setChatsListError(null))
    },
    [dispatch, userId]
  )

  const queueProfileFetch = useCallback(
    (peerIds: string[]) => {
      if (peerIds.length === 0) {
        return
      }

      peerIds.forEach((id) => pendingIdsRef.current.add(id))

      if (isFetchingRef.current) {
        return
      }

      const runFetch = async () => {
        isFetchingRef.current = true

        while (pendingIdsRef.current.size > 0) {
          const ids = Array.from(pendingIdsRef.current)
          pendingIdsRef.current.clear()

          try {
            const profiles = await fetchUserProfiles(ids)
            profilesRef.current = { ...profilesRef.current, ...profiles }
            applyProfiles(latestItemsRef.current)
          } catch {
            // Best-effort profile fetch; keep existing list data.
          }
        }

        isFetchingRef.current = false
      }

      void runFetch()
    },
    [applyProfiles, dispatch]
  )

  useEffect(() => {
    if (!userId) {
      dispatch(clearChatsList())
      profilesRef.current = {}
      latestItemsRef.current = []
      pendingIdsRef.current.clear()
      return
    }

    dispatch(setChatsListStatus("loading"))
    dispatch(setChatsListError(null))
    profilesRef.current = {}
    latestItemsRef.current = []
    pendingIdsRef.current.clear()

    const unsubscribe = subscribeToUserConversations(
      userId,
      (items) => {
        latestItemsRef.current = items
        applyProfiles(items)
        const peerIds = items.map((item) => item.peerId).filter(Boolean) as string[]
        queueProfileFetch(peerIds)
      },
      (loadError) => {
        dispatch(setChatsListStatus("failed"))
        dispatch(setChatsListError(loadError.message ?? "Failed to load chats."))
      }
    )

    return () => {
      unsubscribe()
    }
  }, [applyProfiles, dispatch, queueProfileFetch, userId])

  return { chatList, isLoading: status === "loading", error }
}
