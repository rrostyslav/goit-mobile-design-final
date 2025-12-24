import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { apiClient } from "@/services/apiClient"
import type { ChatMessageDto } from "@/types/api"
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

export const loadChatMessages = createAsyncThunk<ChatMessage[], string>(
  "chatMessages/load",
  async (_chatId) => {
    const response = await apiClient.get<ChatMessageDto[]>("/messages")
    return response.data.map((message) => ({
      id: message.id,
      name: message.senderName,
      message: message.text,
      isOwn: message.isOwn,
    }))
  }
)

const chatMessagesSlice = createSlice({
  name: "chatMessages",
  initialState,
  reducers: {
    clearChatMessages: (state) => {
      state.items = []
      state.status = "idle"
      state.error = null
      state.chatId = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadChatMessages.pending, (state, action) => {
        state.status = "loading"
        state.error = null
        state.chatId = action.meta.arg
      })
      .addCase(loadChatMessages.fulfilled, (state, action) => {
        state.status = "succeeded"
        state.items = action.payload
      })
      .addCase(loadChatMessages.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.error.message ?? "Failed to load messages."
      })
  },
})

export const { clearChatMessages } = chatMessagesSlice.actions
export const chatMessagesReducer = chatMessagesSlice.reducer

export const selectChatMessages = (state: RootState) => state.chatMessages.items
export const selectChatMessagesStatus = (state: RootState) => state.chatMessages.status
export const selectChatMessagesError = (state: RootState) => state.chatMessages.error
export const selectChatMessagesChatId = (state: RootState) => state.chatMessages.chatId
