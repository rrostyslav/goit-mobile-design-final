import { collection, documentId, getDocs, limit, orderBy, query, startAt, endAt, where } from "firebase/firestore"
import { firestore } from "@/services/firebase"
import type { FirestoreUserDoc } from "@/types/firebase"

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
const profileCache = new Map<string, UserProfile>()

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
      const data = doc.data() as FirestoreUserDoc

      return {
        uid: data.uid ?? doc.id,
        displayName: data.displayName ?? data.email ?? "Unknown",
        email: data.email ?? undefined,
        photoURL: data.photoURL ?? null,
      }
    })
    .filter((user) => user.uid !== currentUserId)
}

export const clearUserProfileCache = () => {
  profileCache.clear()
}

export const getCachedUserProfiles = (userIds: string[]) => {
  const cached: Record<string, UserProfile> = {}

  userIds.forEach((id) => {
    const profile = profileCache.get(id)
    if (profile) {
      cached[id] = profile
    }
  })

  return cached
}

const cacheProfiles = (profiles: Record<string, UserProfile>) => {
  Object.values(profiles).forEach((profile) => {
    profileCache.set(profile.uid, profile)
  })
}

export const fetchUserProfiles = async (userIds: string[]) => {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)))

  if (uniqueIds.length === 0) {
    return {}
  }

  const cachedProfiles = getCachedUserProfiles(uniqueIds)
  const idsToFetch = uniqueIds.filter((id) => !cachedProfiles[id])

  if (idsToFetch.length === 0) {
    return cachedProfiles
  }

  const fetchedProfiles: Record<string, UserProfile> = {}

  for (let index = 0; index < idsToFetch.length; index += PROFILE_BATCH_LIMIT) {
    const batch = idsToFetch.slice(index, index + PROFILE_BATCH_LIMIT)
    const usersRef = collection(firestore, "users")
    const q = query(usersRef, where(documentId(), "in", batch))
    const snapshot = await getDocs(q)

    snapshot.forEach((docSnapshot) => {
      const data = docSnapshot.data() as FirestoreUserDoc
      const uid = docSnapshot.id
      fetchedProfiles[uid] = {
        uid,
        displayName: data.displayName ?? null,
        photoURL: data.photoURL ?? null,
      }
    })
  }

  cacheProfiles(fetchedProfiles)

  return { ...cachedProfiles, ...fetchedProfiles }
}
