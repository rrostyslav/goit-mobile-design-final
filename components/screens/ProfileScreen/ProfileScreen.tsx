import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import * as ImagePicker from "expo-image-picker"
import { manipulateAsync, SaveFormat } from "expo-image-manipulator"
import { useTheme } from "@/design-system/theme"
import { Typography } from "@/components/common/Typography"
import { BaseInput } from "@/components/common/BaseInput"
import { Button } from "@/components/common/Button"
import { auth } from "@/services/firebase"
import { fetchUserProfile, updateUserProfile } from "@/services/profile"
import { ImageSourceSheet } from "./ImageSourceSheet"
import CameraIcon from "@/assets/icons/camera.svg"

const placeholderAvatar = require("../../../assets/user-image-placeholder.png")

type AvatarAction = "keep" | "set" | "clear"

export const ProfileScreen = () => {
  const { colors } = useTheme()
  const styles = useMemo(() => createStyles(colors), [colors])
  const currentUser = auth.currentUser
  const [baselineProfile, setBaselineProfile] = useState({
    displayName: currentUser?.displayName ?? "",
    photoURL: currentUser?.photoURL ?? null,
  })
  const [displayName, setDisplayName] = useState(baselineProfile.displayName)
  const [avatarUri, setAvatarUri] = useState<string | null>(baselineProfile.photoURL)
  const [pendingAvatarDataUrl, setPendingAvatarDataUrl] = useState<string | null>(null)
  const [pendingAvatarAction, setPendingAvatarAction] = useState<AvatarAction>("keep")
  const [isSheetVisible, setIsSheetVisible] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const lastLoadedUserId = useRef<string | null>(null)

  const trimmedName = displayName.trim()
  const hasNameChange = trimmedName !== baselineProfile.displayName
  const hasPhotoChange = pendingAvatarAction !== "keep"
  const canSave = (hasNameChange || hasPhotoChange) && trimmedName.length > 0

  useEffect(() => {
    if (!currentUser?.uid) {
      lastLoadedUserId.current = null
      setBaselineProfile({ displayName: "", photoURL: null })
      setDisplayName("")
      setAvatarUri(null)
      setPendingAvatarDataUrl(null)
      setPendingAvatarAction("keep")
      return
    }

    if (lastLoadedUserId.current === currentUser.uid) {
      return
    }

    lastLoadedUserId.current = currentUser.uid
    const fallbackName = currentUser.displayName ?? ""
    const fallbackPhoto = currentUser.photoURL ?? null

    setBaselineProfile({ displayName: fallbackName, photoURL: fallbackPhoto })
    setDisplayName(fallbackName)
    setAvatarUri(fallbackPhoto)
    setPendingAvatarDataUrl(null)
    setPendingAvatarAction("keep")

    let isMounted = true

    fetchUserProfile(currentUser.uid)
      .then((profile) => {
        if (!isMounted) {
          return
        }

        const nextName = profile.displayName ?? fallbackName
        const nextPhoto = profile.photoURL ?? fallbackPhoto

        setBaselineProfile({ displayName: nextName, photoURL: nextPhoto })
        setDisplayName(nextName)
        setAvatarUri(nextPhoto)
        setPendingAvatarDataUrl(null)
        setPendingAvatarAction("keep")
      })
      .catch(() => undefined)

    return () => {
      isMounted = false
    }
  }, [currentUser?.uid])

  const resolveImageSize = useCallback(async (uri: string, width?: number, height?: number) => {
    if (width && height) {
      return { width, height }
    }

    const size = await new Promise<{ width: number; height: number }>((resolve, reject) => {
      Image.getSize(
        uri,
        (imageWidth, imageHeight) => resolve({ width: imageWidth, height: imageHeight }),
        (error) => reject(error)
      )
    })

    return size
  }, [])

  const handlePickImage = useCallback(
    async (source: "camera" | "library") => {
      setError(null)
      setIsSheetVisible(false)

      try {
        const requestPermission =
          source === "camera"
            ? ImagePicker.requestCameraPermissionsAsync
            : ImagePicker.requestMediaLibraryPermissionsAsync
        const { status } = await requestPermission()

        if (status !== "granted") {
          setError("Permission denied. Please allow access in settings.")
          return
        }

        const picker =
          source === "camera" ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync

        const result = await picker({
          mediaTypes: ["images"],
          allowsEditing: false,
          quality: 1,
        })

        if (result.canceled || result.assets.length === 0) {
          return
        }

        const asset = result.assets[0]
        const dimensions = await resolveImageSize(asset.uri, asset.width, asset.height)
        const cropSize = Math.min(dimensions.width, dimensions.height)
        const originX = Math.round((dimensions.width - cropSize) / 2)
        const originY = Math.round((dimensions.height - cropSize) / 2)
        const manipulated = await manipulateAsync(
          asset.uri,
          [
            {
              crop: {
                originX,
                originY,
                width: cropSize,
                height: cropSize,
              },
            },
            { resize: { width: 256, height: 256 } },
          ],
          { compress: 0.9, format: SaveFormat.JPEG, base64: true }
        )

        if (!manipulated.base64) {
          throw new Error("Failed to process image.")
        }

        const dataUrl = `data:image/jpeg;base64,${manipulated.base64}`
        setPendingAvatarDataUrl(dataUrl)
        setPendingAvatarAction("set")
        setAvatarUri(dataUrl)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not open image picker.")
      }
    },
    [resolveImageSize]
  )

  const handleRemovePhoto = useCallback(() => {
    setError(null)
    setIsSheetVisible(false)
    setPendingAvatarDataUrl(null)
    setPendingAvatarAction("clear")
    setAvatarUri(null)
  }, [])

  const handleSave = useCallback(async () => {
    if (!currentUser || !canSave) {
      return
    }

    setError(null)
    setIsSaving(true)

    try {
      const result = await updateUserProfile({
        displayName: trimmedName,
        avatarDataUrl: pendingAvatarAction === "set" ? pendingAvatarDataUrl : null,
        currentPhotoURL: avatarUri,
        avatarAction: pendingAvatarAction,
      })

      setBaselineProfile({
        displayName: result.displayName ?? "",
        photoURL: result.photoURL,
      })
      setPendingAvatarDataUrl(null)
      setPendingAvatarAction("keep")
      setAvatarUri(result.photoURL ?? avatarUri)
      setDisplayName(result.displayName ?? trimmedName)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile.")
    } finally {
      setIsSaving(false)
    }
  }, [avatarUri, canSave, currentUser, pendingAvatarAction, pendingAvatarDataUrl, trimmedName])

  const avatarSource = useMemo(
    () => (avatarUri ? { uri: avatarUri } : placeholderAvatar),
    [avatarUri]
  )

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Typography name="h1" color="textPrimary">
              Profile
            </Typography>
            <Typography name="body-s" color="textMuted">
              Keep your name and avatar up to date for conversations.
            </Typography>
          </View>

          <View style={styles.avatarCard}>
            <View style={styles.avatarRing}>
              <Image source={avatarSource} style={styles.avatar} />
              <Pressable style={styles.avatarEditButton} onPress={() => setIsSheetVisible(true)}>
                <CameraIcon width={18} height={18} color={colors.textPrimary} />
              </Pressable>
            </View>
            <Pressable style={styles.changePhoto} onPress={() => setIsSheetVisible(true)}>
              <Typography name="action-m" color="textPrimary">
                Change photo
              </Typography>
              {pendingAvatarAction !== "keep" && (
                <Typography name="body-s" color="textMuted">
                  Not saved yet
                </Typography>
              )}
            </Pressable>
          </View>

          <View style={styles.section}>
            <Typography name="caption-m" color="textMuted">
              DISPLAY NAME
            </Typography>
            <BaseInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Your name"
              autoCapitalize="words"
              returnKeyType="done"
            />
            <Typography name="body-s" color="textMuted">
              This name appears in chats and user search.
            </Typography>
          </View>

          {currentUser?.email && (
            <View style={styles.section}>
              <Typography name="caption-m" color="textMuted">
                EMAIL
              </Typography>
              <View style={styles.readonlyField}>
                <Typography name="body-m" color="textPrimary">
                  {currentUser.email}
                </Typography>
              </View>
            </View>
          )}

          {error && (
            <View style={styles.errorCard}>
              <Typography name="body-s" color="danger">
                {error}
              </Typography>
            </View>
          )}

          <View style={styles.footer}>
            <Button onPress={handleSave} disabled={!canSave || isSaving}>
              {isSaving ? "Saving..." : "Save changes"}
            </Button>
            {isSaving && (
              <View style={styles.savingStatus}>
                <ActivityIndicator size="small" color={colors.accent} />
                <Typography name="body-s" color="textMuted">
                  Updating profile...
                </Typography>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ImageSourceSheet
        visible={isSheetVisible}
        onClose={() => setIsSheetVisible(false)}
        onPickCamera={() => handlePickImage("camera")}
        onPickLibrary={() => handlePickImage("library")}
        onRemove={handleRemovePhoto}
        showRemove={Boolean(avatarUri)}
      />
    </SafeAreaView>
  )
}

const createStyles = (colors: {
  accent: string
  background: string
  border: string
  borderStrong: string
  dangerBorder: string
  dangerSoft: string
  surface: string
  surfaceMuted: string
  textMuted: string
}) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 28,
      rowGap: 20,
    },
    header: {
      marginTop: 12,
      rowGap: 6,
    },
    avatarCard: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 20,
      paddingVertical: 20,
      rowGap: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    avatarRing: {
      width: 120,
      height: 120,
      borderRadius: 60,
      borderWidth: 2,
      borderColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    avatar: {
      width: 112,
      height: 112,
      borderRadius: 56,
    },
    avatarEditButton: {
      position: "absolute",
      right: 4,
      bottom: 4,
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.borderStrong,
    },
    changePhoto: {
      alignItems: "center",
      rowGap: 2,
    },
    section: {
      rowGap: 8,
    },
    readonlyField: {
      minHeight: 48,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      backgroundColor: colors.surface,
      justifyContent: "center",
      paddingHorizontal: 16,
    },
    errorCard: {
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
      backgroundColor: colors.dangerSoft,
      alignItems: "center",
    },
    footer: {
      rowGap: 12,
    },
    savingStatus: {
      flexDirection: "row",
      alignItems: "center",
      columnGap: 8,
      justifyContent: "center",
    },
  })
