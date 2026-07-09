import PageHeader from '../components/PageHeader'
import CandidatesBrowser from '../components/CandidatesBrowser'
import { useCandidatesContext } from '../context/CandidatesContext'

export default function Candidates() {
  const { candidates, loading, error, updateStatus } = useCandidatesContext()

  return (
    <div>
      <PageHeader
        title="Candidates"
        subtitle="Search, filter, review, and update every applicant."
      />
      <CandidatesBrowser
        candidates={candidates}
        loading={loading}
        error={error}
        onStatusChange={updateStatus}
      />
    </div>
  )
}
