import type { Candidate } from '../types/candidate'

export interface DashboardStats {
  total: number
  shortlisted: number
  rejected: number
  pending: number
  averageScore: number | null
  shortlistingRate: number
}

/** Statuses that count as "advancing" for the shortlisting-rate metric. */
const ADVANCING = new Set(['Shortlisted', 'Interview Scheduled', 'Interviewed', 'Selected'])

export function computeStats(candidates: Candidate[]): DashboardStats {
  const total = candidates.length

  let shortlisted = 0
  let rejected = 0
  let pending = 0
  let advancing = 0
  let scoreSum = 0
  let scoreCount = 0

  for (const c of candidates) {
    const status = c.status ?? 'Pending'
    if (status === 'Shortlisted') shortlisted++
    if (status === 'Rejected') rejected++
    if (status === 'Pending') pending++
    if (ADVANCING.has(status)) advancing++

    if (typeof c.score === 'number' && !Number.isNaN(c.score)) {
      scoreSum += c.score
      scoreCount++
    }
  }

  return {
    total,
    shortlisted,
    rejected,
    pending,
    averageScore: scoreCount > 0 ? scoreSum / scoreCount : null,
    // Share of applicants actively progressing past pending/rejected.
    shortlistingRate: total > 0 ? (advancing / total) * 100 : 0,
  }
}
