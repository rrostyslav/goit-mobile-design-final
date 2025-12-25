import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { ChatListItem } from "@/components/screens/ChatsListScreen/ChatList"
import type { RootState } from "./store"

type ChatsListState = {
  items: ChatListItem[]
  status: "idle" | "loading" | "succeeded" | "failed"
  error: string | null
}

const initialState: ChatsListState = {
  items: [],
  status: "idle",
  error: null,
}

const chatsListSlice = createSlice({
  name: "chatsList",
  initialState,
  reducers: {
    setChatsList: (state, action: PayloadAction<ChatListItem[]>) => {
      state.items = action.payload
    },
    setChatsListStatus: (state, action: PayloadAction<ChatsListState["status"]>) => {
      state.status = action.payload
    },
    setChatsListError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearChatsList: (state) => {
      state.items = []
      state.status = "idle"
      state.error = null
    },
  },
})

export const { clearChatsList, setChatsList, setChatsListError, setChatsListStatus } = chatsListSlice.actions
export const chatsListReducer = chatsListSlice.reducer

export const selectChatsList = (state: RootState) => state.chatsList.items
export const selectChatsListStatus = (state: RootState) => state.chatsList.status
export const selectChatsListError = (state: RootState) => state.chatsList.error
