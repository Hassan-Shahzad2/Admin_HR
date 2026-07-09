import { statusStyle } from '../types/candidate'

export default function StatusBadge({ status }: { status: string | null }) {
  const s = statusStyle(status)
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${s.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status ?? 'Pending'}
    </span>
  )
}
