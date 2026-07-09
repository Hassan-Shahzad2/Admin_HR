import { Eye } from 'lucide-react'
import type { Candidate } from '../types/candidate'
import { formatDate } from '../types/candidate'
import StatusSelect from './StatusSelect'

interface CandidateTableProps {
  candidates: Candidate[]
  onView: (c: Candidate) => void
  onStatusChange: (id: Candidate['id'], status: string) => Promise<{ error: string | null }>
}

function ScorePill({ score }: { score: number | null }) {
  if (score === null || score === undefined) {
    return <span className="text-sm text-slate-400">—</span>
  }
  const rounded = Math.round(score)
  const tone =
    rounded >= 75
      ? 'text-emerald-700 bg-emerald-50 ring-emerald-600/20'
      : rounded >= 50
        ? 'text-amber-700 bg-amber-50 ring-amber-600/20'
        : 'text-rose-700 bg-rose-50 ring-rose-600/20'
  return (
    <span
      className={`inline-flex min-w-[2.75rem] items-center justify-center rounded-lg px-2 py-1 text-sm font-semibold ring-1 ring-inset ${tone}`}
    >
      {rounded}
    </span>
  )
}

function Avatar({ name }: { name: string | null }) {
  const initials =
    (name ?? '?')
      .split(' ')
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase() || '?'
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
      {initials}
    </div>
  )
}

export default function CandidateTable({ candidates, onView, onStatusChange }: CandidateTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3">Candidate</th>
              <th className="px-5 py-3">Phone</th>
              <th className="px-5 py-3">Education</th>
              <th className="px-5 py-3">AI Score</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Applied</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {candidates.map((c) => (
              <tr key={c.id} className="group transition-colors hover:bg-slate-50/60">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={c.name} />
                    <div className="min-w-0">
                      <button
                        onClick={() => onView(c)}
                        className="block truncate text-sm font-semibold text-slate-800 hover:text-brand-600"
                      >
                        {c.name ?? 'Unnamed candidate'}
                      </button>
                      <p className="truncate text-xs text-slate-500">{c.email ?? '—'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm text-slate-600">{c.phone ?? '—'}</td>
                <td className="max-w-[220px] px-5 py-3.5">
                  <p className="truncate text-sm text-slate-600" title={c.education ?? ''}>
                    {c.education ?? '—'}
                  </p>
                </td>
                <td className="px-5 py-3.5">
                  <ScorePill score={c.score} />
                </td>
                <td className="px-5 py-3.5">
                  <StatusSelect
                    value={c.status}
                    onChange={(status) => onStatusChange(c.id, status)}
                  />
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-sm text-slate-500">
                  {formatDate(c.created_at)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    onClick={() => onView(c)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-slate-100 px-5 py-2.5 text-xs text-slate-400">
        {candidates.length} candidate{candidates.length === 1 ? '' : 's'} · AI score scale 0–100
      </div>
    </div>
  )
}
