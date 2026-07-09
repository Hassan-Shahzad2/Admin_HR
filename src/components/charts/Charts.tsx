import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts'
import type { ReactNode } from 'react'
import type { Candidate } from '../../types/candidate'
import {
  applicationsOverTime,
  averageScoreByStatus,
  scoreDistribution,
  statusDistribution,
} from '../../lib/analytics'

const AXIS = { fontSize: 12, fill: '#94a3b8' }

// Map status names to concrete hex colors for chart fills.
const STATUS_HEX: Record<string, string> = {
  Pending: '#f59e0b',
  Shortlisted: '#3b82f6',
  'Interview Scheduled': '#6366f1',
  Interviewed: '#a855f7',
  Selected: '#10b981',
  Rejected: '#f43f5e',
}

export function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: ReactNode
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

function tooltipStyle() {
  return {
    contentStyle: {
      borderRadius: 12,
      border: '1px solid #e2e8f0',
      boxShadow: '0 4px 12px rgb(0 0 0 / 0.06)',
      fontSize: 12,
    },
  }
}

export function ApplicationsOverTimeChart({ candidates }: { candidates: Candidate[] }) {
  const data = applicationsOverTime(candidates)
  if (data.length === 0) return <EmptyChart />
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="appGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} allowDecimals={false} width={32} />
        <Tooltip {...tooltipStyle()} />
        <Area
          type="monotone"
          dataKey="count"
          name="Applications"
          stroke="#3b82f6"
          strokeWidth={2}
          fill="url(#appGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function StatusDistributionChart({ candidates }: { candidates: Candidate[] }) {
  const data = statusDistribution(candidates)
  if (data.length === 0) return <EmptyChart />
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={2}
        >
          {data.map((d) => (
            <Cell key={d.name} fill={STATUS_HEX[d.name] ?? '#94a3b8'} />
          ))}
        </Pie>
        <Tooltip {...tooltipStyle()} />
        <Legend
          iconType="circle"
          wrapperStyle={{ fontSize: 12 }}
          formatter={(v) => <span className="text-slate-600">{v}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function ScoreDistributionChart({ candidates }: { candidates: Candidate[] }) {
  const data = scoreDistribution(candidates)
  const hasData = data.some((d) => d.count > 0)
  if (!hasData) return <EmptyChart />
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="range" tick={{ ...AXIS, fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} allowDecimals={false} width={32} />
        <Tooltip {...tooltipStyle()} cursor={{ fill: '#f8fafc' }} />
        <Bar dataKey="count" name="Candidates" fill="#3b82f6" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function AverageScoreByStatusChart({ candidates }: { candidates: Candidate[] }) {
  const data = averageScoreByStatus(candidates)
  if (data.length === 0) return <EmptyChart />
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ ...AXIS, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={110}
        />
        <Tooltip {...tooltipStyle()} cursor={{ fill: '#f8fafc' }} />
        <Bar dataKey="avg" name="Avg score" radius={[0, 6, 6, 0]}>
          {data.map((d) => (
            <Cell key={d.name} fill={STATUS_HEX[d.name] ?? '#94a3b8'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

function EmptyChart() {
  return (
    <div className="flex h-[260px] items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-400">
      Not enough data to chart yet.
    </div>
  )
}
