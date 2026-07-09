import { useEffect } from 'react'
import {
  X,
  Mail,
  Phone,
  GraduationCap,
  Sparkles,
  Briefcase,
  CheckCircle2,
  XCircle,
  Gauge,
  Calendar,
} from 'lucide-react'
import type { Candidate } from '../types/candidate'
import { parseSkills, formatDate, displayScore } from '../types/candidate'
import StatusSelect from './StatusSelect'

interface CandidateDetailProps {
  candidate: Candidate | null
  onClose: () => void
  onStatusChange: (id: Candidate['id'], status: string) => Promise<{ error: string | null }>
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Mail
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center gap-2 text-slate-800">
        <Icon className="h-4 w-4 text-brand-600" />
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      {children}
    </section>
  )
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <Icon className="h-4 w-4 shrink-0 text-slate-400" />
      <span className="w-16 shrink-0 text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </span>
      <span className="min-w-0 break-words text-sm text-slate-700">{value}</span>
    </div>
  )
}

export default function CandidateDetail({
  candidate,
  onClose,
  onStatusChange,
}: CandidateDetailProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    if (candidate) {
      document.addEventListener('keydown', onKey)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [candidate, onClose])

  if (!candidate) return null

  const skills = parseSkills(candidate.skills)
  const score = candidate.score
  const scoreRounded = score === null ? null : Math.round(score)
  const selected = candidate.selected

  return (
    <div className="fixed inset-0 z-40">
      {/* Backdrop */}
      <div
        className="absolute inset-0 animate-fade-in bg-slate-900/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="absolute right-0 top-0 flex h-full w-full max-w-xl animate-slide-in flex-col bg-slate-50 shadow-panel"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-base font-semibold text-white">
              {(candidate.name ?? '?')
                .split(' ')
                .map((w) => w[0])
                .filter(Boolean)
                .slice(0, 2)
                .join('')
                .toUpperCase() || '?'}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {candidate.name ?? 'Unnamed candidate'}
              </h2>
              <p className="flex items-center gap-1.5 text-sm text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Applied {formatDate(candidate.created_at)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-3">
          <span className="text-sm font-medium text-slate-500">Current status</span>
          <StatusSelect
            value={candidate.status}
            size="md"
            onChange={(status) => onStatusChange(candidate.id, status)}
          />
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {/* Personal Information */}
          <Section icon={Mail} title="Personal information">
            <div className="space-y-0.5">
              <InfoRow icon={Mail} label="Email" value={candidate.email ?? '—'} />
              <InfoRow icon={Phone} label="Phone" value={candidate.phone ?? '—'} />
            </div>
          </Section>

          {/* Education */}
          <Section icon={GraduationCap} title="Education">
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {candidate.education ?? 'No education details provided.'}
            </p>
          </Section>

          {/* Skills */}
          <Section icon={Sparkles} title="Skills">
            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, i) => (
                  <span
                    key={`${skill}-${i}`}
                    className="rounded-lg bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700 ring-1 ring-inset ring-brand-100"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400">No skills listed.</p>
            )}
          </Section>

          {/* Experience */}
          <Section icon={Briefcase} title="Experience">
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {candidate.experience ?? 'No experience details provided.'}
            </p>
          </Section>

          {/* AI Evaluation */}
          <div className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50 to-white p-5">
            <div className="mb-4 flex items-center gap-2 text-brand-800">
              <Sparkles className="h-4 w-4" />
              <h3 className="text-sm font-semibold">AI evaluation</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* AI Score */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
                  <Gauge className="h-3.5 w-3.5" />
                  AI score
                </div>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {displayScore(score)}
                  {scoreRounded !== null && (
                    <span className="text-sm font-medium text-slate-400"> / 100</span>
                  )}
                </p>
                {scoreRounded !== null && (
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-brand-500"
                      style={{ width: `${Math.min(100, Math.max(0, scoreRounded))}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Selection decision */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Selection decision
                </div>
                <p
                  className={`mt-2 inline-flex items-center gap-1.5 text-base font-semibold ${
                    selected ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {selected ? (
                    <>
                      <CheckCircle2 className="h-5 w-5" /> Selected
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5" /> Not selected
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Reason */}
            <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Reason
              </div>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {candidate.reason ?? 'No reason provided by the AI evaluation.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
