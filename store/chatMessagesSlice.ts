import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { ChatMessage } from "@/components/screens/ChatScreen/Message"
import type { RootState } from "./store"

type ChatMessagesState = {
  items: ChatMessage[]
  status: "idle" | "loading" | "succeeded" | "failed"
  error: string | null
  chatId: string | null
}

const initialState: ChatMessagesState = {
  items: [],
  status: "idle",
  error: null,
  chatId: null,
}

const chatMessagesSlice = createSlice({
  name: "chatMessages",
  initialState,
  reducers: {
    setChatMessages: (state, action: PayloadAction<ChatMessage[]>) => {
      state.items = action.payload
    },
    setChatMessagesStatus: (state, action: PayloadAction<ChatMessagesState["status"]>) => {
      state.status = action.payload
    },
    setChatMessagesError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    setChatMessagesChatId: (state, action: PayloadAction<string | null>) => {
      state.chatId = action.payload
    },
    clearChatMessages: (state) => {
      state.items = []
      state.status = "idle"
      state.error = null
      state.chatId = null
    },
  },
})

export const {
  clearChatMessages,
  setChatMessages,
  setChatMessagesChatId,
  setChatMessagesError,
  setChatMessagesStatus,
} = chatMessagesSlice.actions
export const chatMessagesReducer = chatMessagesSlice.reducer

export const selectChatMessages = (state: RootState) => state.chatMessages.items
export const selectChatMessagesStatus = (state: RootState) => state.chatMessages.status
export const selectChatMessagesError = (state: RootState) => state.chatMessages.error
export const selectChatMessagesChatId = (state: RootState) => state.chatMessages.chatId
