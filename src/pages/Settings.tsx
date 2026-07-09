import { LogOut, Database, User, ShieldCheck, RefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../context/AuthContext'
import { useCandidatesContext } from '../context/CandidatesContext'
import { CANDIDATES_TABLE } from '../lib/supabase'

function Card({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof User
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
      <div className="mb-4 flex items-center gap-2 text-slate-800">
        <Icon className="h-4 w-4 text-brand-600" />
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      {children}
    </section>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-medium text-slate-800">{value}</span>
    </div>
  )
}

export default function Settings() {
  const { session, signOut } = useAuth()
  const { candidates, error, refresh } = useCandidatesContext()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  const projectRef = (import.meta.env.VITE_SUPABASE_URL ?? '')
    .replace('https://', '')
    .split('.')[0]

  return (
    <div>
      <PageHeader title="Settings" subtitle="Account and data connection details." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card icon={User} title="Account">
          <Row label="Signed in as" value={session?.user?.email ?? '—'} />
          <Row label="Role" value="HR Administrator" />
          <Row label="User ID" value={session?.user?.id?.slice(0, 12) ?? '—'} />
          <button
            onClick={handleLogout}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </Card>

        <Card icon={Database} title="Data connection">
          <Row label="Provider" value="Supabase" />
          <Row label="Project" value={projectRef || 'Not configured'} />
          <Row label="Table" value={CANDIDATES_TABLE} />
          <Row
            label="Status"
            value={error ? 'Connection error' : `Connected · ${candidates.length} records`}
          />
          <button
            onClick={() => refresh()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh data
          </button>
        </Card>

        <Card icon={ShieldCheck} title="Editing permissions">
          <p className="text-sm leading-relaxed text-slate-600">
            To protect the integrity of AI screening results, this dashboard is read-only for all
            candidate data except <span className="font-semibold text-slate-800">status</span>.
            Name, email, scores, and evaluations are managed by your screening system and cannot be
            changed here.
          </p>
        </Card>
      </div>
    </div>
  )
}
