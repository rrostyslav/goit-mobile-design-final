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
import { clearUserProfileCache, fetchUserProfiles, getCachedUserProfiles } from "@/services/users"
import { mapConversationsToChatList } from "../utils"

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
  const latestItemsRef = useRef<UserConversation[]>([])
  const isFetchingRef = useRef(false)
  const pendingIdsRef = useRef<Set<string>>(new Set())

  const applyProfiles = useCallback(
    (items: UserConversation[]) => {
      if (!userId) {
        return
      }

      const peerIds = items.map((item) => item.peerId).filter(Boolean) as string[]
      const profiles = getCachedUserProfiles(peerIds)
      const mapped: ChatListItem[] = mapConversationsToChatList(items, userId, profiles)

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

      const cachedProfiles = getCachedUserProfiles(peerIds)
      const idsToFetch = peerIds.filter((id) => !cachedProfiles[id])

      if (idsToFetch.length === 0) {
        return
      }

      idsToFetch.forEach((id) => pendingIdsRef.current.add(id))

      if (isFetchingRef.current) {
        return
      }

      const runFetch = async () => {
        isFetchingRef.current = true

        while (pendingIdsRef.current.size > 0) {
          const ids = Array.from(pendingIdsRef.current)
          pendingIdsRef.current.clear()

          try {
            await fetchUserProfiles(ids)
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
      latestItemsRef.current = []
      pendingIdsRef.current.clear()
      clearUserProfileCache()
      return
    }

    dispatch(setChatsListStatus("loading"))
    dispatch(setChatsListError(null))
    latestItemsRef.current = []
    pendingIdsRef.current.clear()
    clearUserProfileCache()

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
