import { useCallback, useState } from "react"
import { searchUsers, type UserSearchResult } from "@/services/users"
import { auth } from "@/services/firebase"

type UseUserSearchResult = {
  results: UserSearchResult[]
  isSearching: boolean
  error: string | null
  search: (value: string) => Promise<void>
  clear: () => void
}

export const useUserSearch = (): UseUserSearchResult => {
  const [results, setResults] = useState<UserSearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const currentUserId = auth.currentUser?.uid

  const search = useCallback(
    async (value: string) => {
      const trimmed = value.trim()

      if (!trimmed) {
        setResults([])
        setError(null)
        return
      }

      setIsSearching(true)
      setError(null)

      try {
        const nextResults = await searchUsers(trimmed, currentUserId)
        setResults(nextResults)
      } catch (searchError) {
        setError(searchError instanceof Error ? searchError.message : "Failed to search users.")
      } finally {
        setIsSearching(false)
      }
    },
    [currentUserId]
  )

  const clear = useCallback(() => {
    setResults([])
    setError(null)
    setIsSearching(false)
  }, [])

  return { results, isSearching, error, search, clear }
}
