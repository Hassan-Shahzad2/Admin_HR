import { useCallback, useEffect, useState } from 'react'
import { supabase, CANDIDATES_TABLE } from '../lib/supabase'
import type { Candidate } from '../types/candidate'

interface UseCandidatesResult {
  candidates: Candidate[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  updateStatus: (id: Candidate['id'], status: string) => Promise<{ error: string | null }>
}

export function useCandidates(): UseCandidatesResult {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCandidates = useCallback(async () => {
    setError(null)
    const { data, error } = await supabase
      .from(CANDIDATES_TABLE)
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
      setCandidates([])
    } else {
      setCandidates((data ?? []) as Candidate[])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchCandidates()

    // Live updates: reflect inserts/updates/deletes as they happen.
    const channel = supabase
      .channel('candidates-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: CANDIDATES_TABLE },
        () => {
          fetchCandidates()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchCandidates])

  const updateStatus = useCallback(
    async (id: Candidate['id'], status: string) => {
      // Optimistic update for instant UI feedback.
      setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)))

      const { error } = await supabase
        .from(CANDIDATES_TABLE)
        .update({ status })
        .eq('id', id)

      if (error) {
        // Revert by refetching authoritative data.
        await fetchCandidates()
        return { error: error.message }
      }
      return { error: null }
    },
    [fetchCandidates]
  )

  return { candidates, loading, error, refresh: fetchCandidates, updateStatus }
}
