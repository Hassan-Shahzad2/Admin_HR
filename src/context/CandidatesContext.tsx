import { createContext, useContext, type ReactNode } from 'react'
import { useCandidates } from '../hooks/useCandidates'
import type { Candidate } from '../types/candidate'

interface CandidatesContextValue {
  candidates: Candidate[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  updateStatus: (id: Candidate['id'], status: string) => Promise<{ error: string | null }>
}

const CandidatesContext = createContext<CandidatesContextValue | undefined>(undefined)

export function CandidatesProvider({ children }: { children: ReactNode }) {
  const value = useCandidates()
  return <CandidatesContext.Provider value={value}>{children}</CandidatesContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCandidatesContext() {
  const ctx = useContext(CandidatesContext)
  if (!ctx) throw new Error('useCandidatesContext must be used within a CandidatesProvider')
  return ctx
}
