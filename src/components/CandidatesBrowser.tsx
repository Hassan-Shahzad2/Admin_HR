import { useState } from 'react'
import { Search, SlidersHorizontal, Users } from 'lucide-react'
import type { Candidate } from '../types/candidate'
import CandidateTable from './CandidateTable'
import CandidateDetail from './CandidateDetail'
import { EmptyState, TableSkeleton, ErrorBanner } from './States'
import { useCandidateFilters, type ScoreRange } from '../hooks/useCandidateFilters'

const STATUS_FILTERS = ['All', 'Pending', 'Shortlisted', 'Rejected'] as const

const SCORE_FILTERS: { value: ScoreRange; label: string }[] = [
  { value: 'all', label: 'Any score' },
  { value: '80+', label: '80 and above' },
  { value: '60-79', label: '60 – 79' },
  { value: '40-59', label: '40 – 59' },
  { value: '<40', label: 'Below 40' },
]

interface Props {
  candidates: Candidate[]
  loading: boolean
  error: string | null
  onStatusChange: (id: Candidate['id'], status: string) => Promise<{ error: string | null }>
}

export default function CandidatesBrowser({ candidates, loading, error, onStatusChange }: Props) {
  const { query, setQuery, statusFilter, setStatusFilter, scoreRange, setScoreRange, filtered } =
    useCandidateFilters(candidates)
  const [selected, setSelected] = useState<Candidate | null>(null)

  // Keep the open panel in sync with live data updates.
  const activeSelected =
    selected && (candidates.find((c) => c.id === selected.id) ?? selected)

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, skills, or education"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status segmented filter */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  statusFilter === f
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Score filter */}
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={scoreRange}
              onChange={(e) => setScoreRange(e.target.value as ScoreRange)}
              className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm font-medium text-slate-600 focus:border-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-100"
            >
              {SCORE_FILTERS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      {error ? (
        <ErrorBanner message={error} />
      ) : loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-card">
          <TableSkeleton />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={candidates.length === 0 ? 'No candidates yet' : 'No matching candidates'}
          description={
            candidates.length === 0
              ? 'Applications from your screening pipeline will appear here as they come in.'
              : 'Try adjusting your search terms or filters to widen the results.'
          }
        />
      ) : (
        <CandidateTable
          candidates={filtered}
          onView={setSelected}
          onStatusChange={onStatusChange}
        />
      )}

      <CandidateDetail
        candidate={activeSelected ?? null}
        onClose={() => setSelected(null)}
        onStatusChange={onStatusChange}
      />
    </div>
  )
}
