import {
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Gauge,
  TrendingUp,
  RefreshCw,
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import CandidatesBrowser from '../components/CandidatesBrowser'
import { ChartCard, ApplicationsOverTimeChart, StatusDistributionChart } from '../components/charts/Charts'
import { useCandidatesContext } from '../context/CandidatesContext'
import { computeStats } from '../lib/stats'
import { displayScore } from '../types/candidate'

export default function Dashboard() {
  const { candidates, loading, error, updateStatus, refresh } = useCandidatesContext()
  const stats = computeStats(candidates)

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your AI resume screening pipeline."
        actions={
          <button
            onClick={() => refresh()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total applications" value={String(stats.total)} icon={Users} tone="brand" />
        <StatCard
          label="Shortlisted"
          value={String(stats.shortlisted)}
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard label="Rejected" value={String(stats.rejected)} icon={XCircle} tone="rose" />
        <StatCard label="Pending" value={String(stats.pending)} icon={Clock} tone="amber" />
        <StatCard
          label="Average AI score"
          value={stats.averageScore === null ? '—' : displayScore(stats.averageScore)}
          icon={Gauge}
          tone="indigo"
          hint="Across scored candidates"
        />
        <StatCard
          label="Shortlisting rate"
          value={`${stats.shortlistingRate.toFixed(1)}%`}
          icon={TrendingUp}
          tone="slate"
          hint="Advancing past pending/rejected"
        />
      </div>

      {/* Mini charts */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Applications over time" subtitle="Daily volume of new candidates">
          <ApplicationsOverTimeChart candidates={candidates} />
        </ChartCard>
        <ChartCard title="Status distribution" subtitle="Where candidates sit in the pipeline">
          <StatusDistributionChart candidates={candidates} />
        </ChartCard>
      </div>

      {/* Candidates */}
      <div className="mt-8">
        <h2 className="mb-4 text-lg font-bold tracking-tight text-slate-900">Candidates</h2>
        <CandidatesBrowser
          candidates={candidates}
          loading={loading}
          error={error}
          onStatusChange={updateStatus}
        />
      </div>
    </div>
  )
}
