import { BarChart3 } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { EmptyState, Spinner, ErrorBanner } from '../components/States'
import {
  ChartCard,
  ApplicationsOverTimeChart,
  StatusDistributionChart,
  ScoreDistributionChart,
  AverageScoreByStatusChart,
} from '../components/charts/Charts'
import { useCandidatesContext } from '../context/CandidatesContext'
import { computeStats } from '../lib/stats'
import { displayScore } from '../types/candidate'

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
    </div>
  )
}

export default function Analytics() {
  const { candidates, loading, error } = useCandidatesContext()
  const stats = computeStats(candidates)

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Trends and distributions across your candidate pool." />

      {error ? (
        <ErrorBanner message={error} />
      ) : loading ? (
        <Spinner label="Loading analytics…" />
      ) : candidates.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No data to analyze yet"
          description="Once candidates start flowing through your screening pipeline, charts will appear here."
        />
      ) : (
        <div className="space-y-6">
          {/* Headline metrics */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <MiniStat label="Total applications" value={String(stats.total)} />
            <MiniStat
              label="Average AI score"
              value={stats.averageScore === null ? '—' : displayScore(stats.averageScore)}
            />
            <MiniStat label="Shortlisted" value={String(stats.shortlisted)} />
            <MiniStat label="Shortlisting rate" value={`${stats.shortlistingRate.toFixed(1)}%`} />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ChartCard title="Applications over time" subtitle="New candidates per day">
              <ApplicationsOverTimeChart candidates={candidates} />
            </ChartCard>
            <ChartCard title="Status distribution" subtitle="Pipeline breakdown by status">
              <StatusDistributionChart candidates={candidates} />
            </ChartCard>
            <ChartCard title="AI score distribution" subtitle="Candidates grouped by score band">
              <ScoreDistributionChart candidates={candidates} />
            </ChartCard>
            <ChartCard title="Average AI score by status" subtitle="How scores vary across stages">
              <AverageScoreByStatusChart candidates={candidates} />
            </ChartCard>
          </div>
        </div>
      )}
    </div>
  )
}
