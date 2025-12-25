import { RootNavigator } from "@/navigation/RootNavigator"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { StyleSheet } from "react-native"

export default function Index() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <RootNavigator />
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
