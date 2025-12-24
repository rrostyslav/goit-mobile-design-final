import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { apiClient } from "@/services/apiClient"
import type { ChatSummaryDto } from "@/types/api"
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

export const loadChatsList = createAsyncThunk<ChatListItem[]>("chatsList/load", async () => {
  const response = await apiClient.get<ChatSummaryDto[]>("/chats")
  return response.data.map((chat) => ({
    id: chat.id,
    username: chat.title,
    lastMessage: chat.lastMessageSender ? `${chat.lastMessageSender}: ${chat.lastMessageText}` : chat.lastMessageText,
    unreadCount: chat.unreadCount,
  }))
})

const chatsListSlice = createSlice({
  name: "chatsList",
  initialState,
  reducers: {
    clearChatsList: (state) => {
      state.items = []
      state.status = "idle"
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadChatsList.pending, (state) => {
        state.status = "loading"
        state.error = null
      })
      .addCase(loadChatsList.fulfilled, (state, action) => {
        state.status = "succeeded"
        state.items = action.payload
      })
      .addCase(loadChatsList.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.error.message ?? "Failed to load chats."
      })
  },
})

export const { clearChatsList } = chatsListSlice.actions
export const chatsListReducer = chatsListSlice.reducer

export const selectChatsList = (state: RootState) => state.chatsList.items
export const selectChatsListStatus = (state: RootState) => state.chatsList.status
export const selectChatsListError = (state: RootState) => state.chatsList.error
