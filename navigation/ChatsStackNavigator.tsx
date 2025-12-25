import { DrawerActions, useNavigation } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { ChatScreen } from "@/components/screens/ChatScreen"
import { ChatsListScreen } from "@/components/screens/ChatsListScreen"
import { Typography } from "@/components/common/Typography"
import type { ChatListItem } from "@/components/screens/ChatsListScreen/ChatList"
import type { ChatsStackParamList } from "@/types/navigation"
import { useTheme } from "@/design-system/theme"
import { useCallback } from "react"
import type { NativeStackNavigationProp } from "@react-navigation/native-stack"
import { Platform, Pressable, StyleSheet } from "react-native"
import MenuIcon from "@/assets/icons/menu.svg"

const ChatsStack = createNativeStackNavigator<ChatsStackParamList>()

const HeaderTitle = ({ title }: { title: string }) => (
  <Typography name="h4" color="textPrimary">
    {title}
  </Typography>
)

const HeaderMenuButton = ({ onPress }: { onPress: () => void }) => {
  const { colors } = useTheme()

  return (
    <Pressable
      onPress={onPress}
      style={styles.menuButton}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Open menu"
    >
      <MenuIcon width={20} height={20} color={colors.textPrimary} />
    </Pressable>
  )
}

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
      screenOptions={({ navigation }) => {
        const baseOptions = {
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.textPrimary,
          headerShadowVisible: true,
          headerTitleAlign: "left" as const,
        }

        if (Platform.OS !== "android") {
          return baseOptions
        }

        return {
          ...baseOptions,
          headerLeft: () => (
            <HeaderMenuButton onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())} />
          ),
        }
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

const styles = StyleSheet.create({
  menuButton: {
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    marginLeft: 0,
    marginRight: 12,
  },
})
