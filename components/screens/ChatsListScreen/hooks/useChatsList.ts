import { useEffect } from "react"
import { loadChatsList, selectChatsList, selectChatsListError, selectChatsListStatus } from "@/store/chatsListSlice"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import type { ChatListItem } from "../ChatList"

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

  useEffect(() => {
    if (status === "idle") {
      dispatch(loadChatsList())
    }
  }, [dispatch, status])

  return { chatList, isLoading: status === "loading", error }
}
