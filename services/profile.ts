import { updateProfile } from "firebase/auth"
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore"
import { auth, firestore } from "@/services/firebase"
import type { FirestoreUserDoc } from "@/types/firebase"

export type ProfileUpdatePayload = {
  displayName?: string
  avatarDataUrl?: string | null
  currentPhotoURL?: string | null
  avatarAction?: "set" | "clear" | "keep"
}

type ProfileUpdateResult = {
  photoURL: string | null
  displayName: string | null
}

export const updateUserProfile = async ({
  displayName,
  avatarDataUrl,
  currentPhotoURL,
  avatarAction,
}: ProfileUpdatePayload): Promise<ProfileUpdateResult> => {
  const currentUser = auth.currentUser

  if (!currentUser) {
    throw new Error("No authenticated user available.")
  }

  const nextDisplayName = displayName ?? currentUser.displayName ?? null
  const fallbackPhotoURL = currentPhotoURL ?? currentUser.photoURL ?? null
  const resolvedAction = avatarAction ?? (typeof avatarDataUrl === "string" ? "set" : "keep")
  const shouldUpdatePhoto = resolvedAction !== "keep"
  let nextPhotoURL = fallbackPhotoURL

  if (resolvedAction === "set") {
    nextPhotoURL = typeof avatarDataUrl === "string" ? avatarDataUrl : fallbackPhotoURL
  }

  if (resolvedAction === "clear") {
    nextPhotoURL = null
  }

  await updateProfile(currentUser, {
    displayName: nextDisplayName ?? undefined,
  })

  const updateData: { displayName?: string | null; photoURL?: string | null; updatedAt: ReturnType<typeof serverTimestamp> } =
    {
      displayName: nextDisplayName,
      updatedAt: serverTimestamp(),
    }

  if (shouldUpdatePhoto) {
    updateData.photoURL = nextPhotoURL
  }

  await setDoc(doc(firestore, "users", currentUser.uid), updateData, { merge: true })

  return { photoURL: nextPhotoURL, displayName: nextDisplayName }
}

export const fetchUserProfile = async (userId: string): Promise<ProfileUpdateResult> => {
  const snapshot = await getDoc(doc(firestore, "users", userId))

  if (!snapshot.exists()) {
    return { displayName: null, photoURL: null }
  }

  const data = snapshot.data() as FirestoreUserDoc

  return {
    displayName: data.displayName ?? null,
    photoURL: data.photoURL ?? null,
  }
}
