import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Loader2 } from 'lucide-react'
import { STATUS_OPTIONS, statusStyle } from '../types/candidate'

interface StatusSelectProps {
  value: string | null
  onChange: (status: string) => Promise<{ error: string | null }>
  size?: 'sm' | 'md'
}

export default function StatusSelect({ value, onChange, size = 'sm' }: StatusSelectProps) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = value ?? 'Pending'
  const s = statusStyle(current)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  async function pick(status: string) {
    setOpen(false)
    if (status === current) return
    setSaving(true)
    await onChange(status)
    setSaving(false)
  }

  const pad = size === 'md' ? 'px-3 py-2 text-sm' : 'px-2.5 py-1 text-xs'

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset transition-colors ${s.badge} ${pad} hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500`}
      >
        {saving ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
        )}
        {current}
        <ChevronDown className="h-3.5 w-3.5 opacity-60" />
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-1.5 w-48 animate-fade-in overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
          {STATUS_OPTIONS.map((opt) => {
            const os = statusStyle(opt)
            const active = opt === current
            return (
              <button
                key={opt}
                onClick={() => pick(opt)}
                className="flex w-full items-center justify-between px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${os.dot}`} />
                  {opt}
                </span>
                {active && <Check className="h-4 w-4 text-brand-600" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
