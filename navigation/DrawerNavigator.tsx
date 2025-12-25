import { Platform, StyleSheet, View } from "react-native"
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
  DrawerItemList,
  type DrawerContentComponentProps,
} from "@react-navigation/drawer"
import { Typography } from "@/components/common/Typography"
import { ChatsStackNavigator } from "@/navigation/ChatsStackNavigator"
import type { DrawerParamList } from "@/types/navigation"
import { useTheme } from "@/design-system/theme"
import { useCallback } from "react"
import { ProfileScreen } from "@/components/screens/ProfileScreen"
import { signOut } from "firebase/auth"
import { auth } from "@/services/firebase"

const Drawer = createDrawerNavigator<DrawerParamList>()

const PlaceholderScreen = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <View style={styles.placeholderContainer}>
    <Typography name="h1" color="textPrimary">
      {title}
    </Typography>
    <Typography name="body-s" color="textMuted">
      {subtitle}
    </Typography>
  </View>
)

const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const { colors } = useTheme()
  const handleLogout = useCallback(() => {
    signOut(auth).catch(() => undefined)
  }, [])

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.drawerScroll}>
      <View style={styles.drawerContent}>
        <View>
          <DrawerItemList {...props} />
        </View>
        <View style={styles.drawerFooter}>
          <DrawerItem
            label="Log out"
            labelStyle={{ color: colors.danger }}
            onPress={handleLogout}
            inactiveTintColor={colors.danger}
          />
        </View>
      </View>
    </DrawerContentScrollView>
  )
}

export const DrawerNavigator = () => {
  const { colors } = useTheme()

  return (
    <Drawer.Navigator
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: colors.accent,
        drawerInactiveTintColor: colors.textMuted,
        drawerStyle: { backgroundColor: colors.surface },
        swipeEnabled: Platform.OS === "ios",
      }}
      drawerContent={(props) => <CustomDrawerContent {...props} />}
    >
      <Drawer.Screen name="Chats" component={ChatsStackNavigator} options={{ title: "Chats" }} />
      <Drawer.Screen name="Profile" component={ProfileScreen} options={{ title: "Profile" }} />
      <Drawer.Screen name="Support" options={{ title: "Support" }}>
        {() => <PlaceholderScreen title="Support" subtitle="Extra drawer section placeholder." />}
      </Drawer.Screen>
    </Drawer.Navigator>
  )
}

const styles = StyleSheet.create({
  drawerScroll: {
    flexGrow: 1,
  },
  drawerContent: {
    flex: 1,
    justifyContent: "space-between",
  },
  drawerFooter: {
    marginTop: "auto",
  },
  placeholderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    rowGap: 8,
    paddingHorizontal: 24,
  },
})
