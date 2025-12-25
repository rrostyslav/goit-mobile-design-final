export type RootStackParamList = {
  Login: undefined
  Register: undefined
  AppDrawer: undefined
}

export type DrawerParamList = {
  Chats: undefined
  Profile: undefined
}

export type ChatsStackParamList = {
  ChatsList: undefined
  Chat: { chatId: string; username: string; participantId: string } | undefined
}
