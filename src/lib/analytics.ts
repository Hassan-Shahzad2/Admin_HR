import type { Candidate } from '../types/candidate'
import { STATUS_OPTIONS } from '../types/candidate'

export interface TimePoint {
  date: string
  label: string
  count: number
}

export interface StatusSlice {
  name: string
  value: number
}

export interface ScoreBucket {
  range: string
  count: number
}

/** Applications grouped by day (based on created_at), sorted ascending. */
export function applicationsOverTime(candidates: Candidate[]): TimePoint[] {
  const byDay = new Map<string, number>()
  for (const c of candidates) {
    if (!c.created_at) continue
    const d = new Date(c.created_at)
    if (Number.isNaN(d.getTime())) continue
    const key = d.toISOString().slice(0, 10)
    byDay.set(key, (byDay.get(key) ?? 0) + 1)
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({
      date,
      label: new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      count,
    }))
}

/** Count per status, in the canonical status order. */
export function statusDistribution(candidates: Candidate[]): StatusSlice[] {
  const counts = new Map<string, number>()
  for (const c of candidates) {
    const s = c.status ?? 'Pending'
    counts.set(s, (counts.get(s) ?? 0) + 1)
  }
  return STATUS_OPTIONS.map((name) => ({ name, value: counts.get(name) ?? 0 })).filter(
    (s) => s.value > 0
  )
}

/** Histogram of AI scores in 10-point buckets. */
export function scoreDistribution(candidates: Candidate[]): ScoreBucket[] {
  const buckets = Array.from({ length: 10 }, (_, i) => ({
    range: `${i * 10}-${i * 10 + 9}`,
    count: 0,
  }))
  for (const c of candidates) {
    if (typeof c.score !== 'number' || Number.isNaN(c.score)) continue
    const idx = Math.min(9, Math.max(0, Math.floor(c.score / 10)))
    buckets[idx].count++
  }
  return buckets
}

/** Average AI score per status (only statuses with candidates). */
export function averageScoreByStatus(candidates: Candidate[]): { name: string; avg: number }[] {
  const sums = new Map<string, { sum: number; n: number }>()
  for (const c of candidates) {
    if (typeof c.score !== 'number' || Number.isNaN(c.score)) continue
    const s = c.status ?? 'Pending'
    const cur = sums.get(s) ?? { sum: 0, n: 0 }
    cur.sum += c.score
    cur.n += 1
    sums.set(s, cur)
  }
  return STATUS_OPTIONS.filter((s) => sums.has(s)).map((name) => {
    const { sum, n } = sums.get(name)!
    return { name, avg: Math.round((sum / n) * 10) / 10 }
  })
}
