import { Modal, Pressable, StyleSheet, View } from "react-native"
import { useMemo } from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useTheme } from "@/design-system/theme"
import { Typography } from "@/components/common/Typography"
import CameraIcon from "@/assets/icons/camera.svg"
import GalleryIcon from "@/assets/icons/gallery.svg"
import TrashIcon from "@/assets/icons/trash.svg"

type ImageSourceSheetProps = {
  visible: boolean
  onClose: () => void
  onPickCamera: () => void
  onPickLibrary: () => void
  onRemove?: () => void
  showRemove?: boolean
}

export const ImageSourceSheet = ({
  visible,
  onClose,
  onPickCamera,
  onPickLibrary,
  onRemove,
  showRemove = false,
}: ImageSourceSheetProps) => {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const styles = useMemo(() => createStyles(colors, insets.bottom), [colors, insets.bottom])

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <Typography name="h4" color="textPrimary">
            Change photo
          </Typography>
          <Typography name="body-s" color="textMuted">
            Pick a new avatar from your camera or gallery. We will crop it to a circle.
          </Typography>
          <View style={styles.actions}>
            <Pressable style={styles.actionButton} onPress={onPickCamera}>
              <View style={styles.iconWrap}>
                <CameraIcon width={20} height={20} color={colors.textPrimary} />
              </View>
              <View style={styles.actionText}>
                <Typography name="action-m" color="textPrimary">
                  Take photo
                </Typography>
                <Typography name="body-s" color="textMuted">
                  Use your camera
                </Typography>
              </View>
            </Pressable>
            <Pressable style={styles.actionButton} onPress={onPickLibrary}>
              <View style={styles.iconWrap}>
                <GalleryIcon width={20} height={20} color={colors.textPrimary} />
              </View>
              <View style={styles.actionText}>
                <Typography name="action-m" color="textPrimary">
                  Choose from gallery
                </Typography>
                <Typography name="body-s" color="textMuted">
                  Select a recent photo
                </Typography>
              </View>
            </Pressable>
            {showRemove && onRemove ? (
              <Pressable style={[styles.actionButton, styles.removeButton]} onPress={onRemove}>
                <View style={styles.iconWrap}>
                  <TrashIcon width={20} height={20} color={colors.danger} />
                </View>
                <View style={styles.actionText}>
                  <Typography name="action-m" color="danger">
                    Remove photo
                  </Typography>
                  <Typography name="body-s" color="textMuted">
                    Use the default avatar
                  </Typography>
                </View>
              </Pressable>
            ) : null}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const createStyles = (
  colors: { background: string; border: string; danger: string; surface: string; surfaceMuted: string },
  insetBottom: number
) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.55)",
      justifyContent: "flex-end",
    },
    sheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      paddingBottom: Math.max(insetBottom, 12) + 12,
      rowGap: 12,
    },
    actions: {
      rowGap: 12,
      marginTop: 4,
    },
    actionButton: {
      flexDirection: "row",
      alignItems: "center",
      columnGap: 12,
      padding: 12,
      borderRadius: 16,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.border,
    },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
    },
    actionText: {
      flex: 1,
      rowGap: 2,
    },
    removeButton: {
      borderColor: colors.danger,
    },
  })
