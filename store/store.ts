import { configureStore } from "@reduxjs/toolkit"
import { chatMessagesReducer } from "./chatMessagesSlice"
import { chatsListReducer } from "./chatsListSlice"

export const store = configureStore({
  reducer: {
    chatsList: chatsListReducer,
    chatMessages: chatMessagesReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
