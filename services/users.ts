import { collection, getDocs, limit, orderBy, query, startAt, endAt } from "firebase/firestore"
import { firestore } from "@/services/firebase"

export type UserSearchResult = {
  uid: string
  displayName: string
  email?: string
  photoURL?: string | null
}

const MAX_SEARCH_RESULTS = 25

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
