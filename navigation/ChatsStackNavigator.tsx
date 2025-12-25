import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { useNavigation } from "@react-navigation/native"
import { ChatScreen } from "@/components/screens/ChatScreen"
import { ChatsListScreen } from "@/components/screens/ChatsListScreen"
import { Typography } from "@/components/common/Typography"
import type { ChatListItem } from "@/components/screens/ChatsListScreen/ChatList"
import type { ChatsStackParamList } from "@/types/navigation"
import { useTheme } from "@/design-system/theme"
import { useCallback } from "react"
import type { NativeStackNavigationProp } from "@react-navigation/native-stack"

const ChatsStack = createNativeStackNavigator<ChatsStackParamList>()

const HeaderTitle = ({ title }: { title: string }) => (
  <Typography name="h4" color="textPrimary">
    {title}
  </Typography>
)

const ChatsListScreenWithNavigation = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ChatsStackParamList>>()

  const handleChatPress = useCallback(
    (chat: ChatListItem) => {
      if (!chat.participantId) {
        return
      }

      navigation.navigate("Chat", {
        chatId: chat.id,
        username: chat.username,
        participantId: chat.participantId,
      })
    },
    [navigation]
  )

  return <ChatsListScreen onChatPress={handleChatPress} />
}

export const ChatsStackNavigator = () => {
  const { colors } = useTheme()

  return (
    <ChatsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerShadowVisible: true,
        headerTitleAlign: "left",
      }}
    >
      <ChatsStack.Screen
        name="ChatsList"
        component={ChatsListScreenWithNavigation}
        options={{
          headerTitle: () => <HeaderTitle title="Chats" />,
        }}
      />
      <ChatsStack.Screen
        name="Chat"
        component={ChatScreen}
        options={({ route }) => ({
          headerTitle: () => <HeaderTitle title={route.params?.username ?? "Chat"} />,
        })}
      />
    </ChatsStack.Navigator>
  )
}
