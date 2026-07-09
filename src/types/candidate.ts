// Matches the existing `Candidates` table exactly. No extra columns are assumed.
export interface Candidate {
  id: string | number
  name: string | null
  email: string | null
  phone: string | null
  education: string | null
  skills: string | string[] | null
  experience: string | null
  score: number | null
  selected: boolean | null
  reason: string | null
  status: string | null
  created_at: string | null
}

// The only field HR is allowed to edit.
export const STATUS_OPTIONS = [
  'Pending',
  'Shortlisted',
  'Interview Scheduled',
  'Interviewed',
  'Selected',
  'Rejected',
] as const

export type CandidateStatus = (typeof STATUS_OPTIONS)[number]

// Color treatment per status, used for badges throughout the app.
export const STATUS_STYLES: Record<string, { dot: string; badge: string }> = {
  Pending: { dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
  Shortlisted: { dot: 'bg-blue-500', badge: 'bg-blue-50 text-blue-700 ring-blue-600/20' },
  'Interview Scheduled': {
    dot: 'bg-indigo-500',
    badge: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  },
  Interviewed: { dot: 'bg-purple-500', badge: 'bg-purple-50 text-purple-700 ring-purple-600/20' },
  Selected: { dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  Rejected: { dot: 'bg-rose-500', badge: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
}

export function statusStyle(status: string | null) {
  return STATUS_STYLES[status ?? ''] ?? {
    dot: 'bg-slate-400',
    badge: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  }
}

/**
 * Skills may arrive as a real array, a JSON-encoded array string, or a plain
 * comma / semicolon / newline separated string. Normalize all of them to a
 * clean string[].
 */
export function parseSkills(skills: Candidate['skills']): string[] {
  if (!skills) return []
  if (Array.isArray(skills)) return skills.map((s) => String(s).trim()).filter(Boolean)

  const raw = String(skills).trim()
  if (!raw) return []

  if (raw.startsWith('[')) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed.map((s) => String(s).trim()).filter(Boolean)
    } catch {
      // fall through to delimiter splitting
    }
  }

  return raw
    .split(/[,;\n|/]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** Score can be null; clamp/round for display. */
export function displayScore(score: number | null): string {
  if (score === null || score === undefined || Number.isNaN(score)) return '—'
  return Math.round(score).toString()
}

/** Human-friendly date. */
export function formatDate(value: string | null): string {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}
