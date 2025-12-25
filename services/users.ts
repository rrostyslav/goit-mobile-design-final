import { collection, documentId, getDocs, limit, orderBy, query, startAt, endAt, where } from "firebase/firestore"
import { firestore } from "@/services/firebase"

export type UserSearchResult = {
  uid: string
  displayName: string
  email?: string
  photoURL?: string | null
}

export type UserProfile = {
  uid: string
  displayName?: string | null
  photoURL?: string | null
}

const MAX_SEARCH_RESULTS = 25
const PROFILE_BATCH_LIMIT = 10

export const searchUsers = async (searchTerm: string, currentUserId?: string) => {
  const trimmed = searchTerm.trim()

  if (!trimmed) {
    return []
  }

  const field = trimmed.includes("@") ? "email" : "displayName"
  const usersRef = collection(firestore, "users")
  const q = query(
    usersRef,
    orderBy(field),
    startAt(trimmed),
    endAt(`${trimmed}\uf8ff`),
    limit(MAX_SEARCH_RESULTS)
  )
  const snapshot = await getDocs(q)

  return snapshot.docs
    .map((doc) => {
      const data = doc.data() as {
        uid?: string
        displayName?: string
        email?: string
        photoURL?: string | null
      }

      return {
        uid: data.uid ?? doc.id,
        displayName: data.displayName ?? data.email ?? "Unknown",
        email: data.email,
        photoURL: data.photoURL ?? null,
      }
    })
    .filter((user) => user.uid !== currentUserId)
}

export const fetchUserProfiles = async (userIds: string[]) => {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)))

  if (uniqueIds.length === 0) {
    return {}
  }

  const profiles: Record<string, UserProfile> = {}

  for (let index = 0; index < uniqueIds.length; index += PROFILE_BATCH_LIMIT) {
    const batch = uniqueIds.slice(index, index + PROFILE_BATCH_LIMIT)
    const usersRef = collection(firestore, "users")
    const q = query(usersRef, where(documentId(), "in", batch))
    const snapshot = await getDocs(q)

    snapshot.forEach((docSnapshot) => {
      const data = docSnapshot.data() as { displayName?: string | null; photoURL?: string | null }
      const uid = docSnapshot.id
      profiles[uid] = {
        uid,
        displayName: data.displayName ?? null,
        photoURL: data.photoURL ?? null,
      }
    })
  }

  return profiles
}
