import { useMemo, useState } from 'react'
import type { Candidate } from '../types/candidate'
import { parseSkills } from '../types/candidate'

export type ScoreRange = 'all' | '80+' | '60-79' | '40-59' | '<40'

const SCORE_MATCHERS: Record<ScoreRange, (s: number | null) => boolean> = {
  all: () => true,
  '80+': (s) => s !== null && s >= 80,
  '60-79': (s) => s !== null && s >= 60 && s < 80,
  '40-59': (s) => s !== null && s >= 40 && s < 60,
  '<40': (s) => s !== null && s < 40,
}

export function useCandidateFilters(candidates: Candidate[]) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [scoreRange, setScoreRange] = useState<ScoreRange>('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return candidates.filter((c) => {
      // Status filter
      if (statusFilter !== 'All' && (c.status ?? 'Pending') !== statusFilter) return false

      // Score filter
      if (!SCORE_MATCHERS[scoreRange](c.score ?? null)) return false

      // Search across name, email, skills, education
      if (q) {
        const haystack = [
          c.name ?? '',
          c.email ?? '',
          c.education ?? '',
          parseSkills(c.skills).join(' '),
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [candidates, query, statusFilter, scoreRange])

  return {
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    scoreRange,
    setScoreRange,
    filtered,
  }
}
