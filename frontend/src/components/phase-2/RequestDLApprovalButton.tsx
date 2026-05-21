import { useAuthStore } from '../../store/authStore.ts'
import { useApprovalHistory, useRequestApproval } from '../../hooks/useApprovals'

export default function RequestApprovalButton({ projectId }: { projectId: number }) {
    const hasRole = useAuthStore(s => s.hasRole)
    const { data: approvals = [] } = useApprovalHistory(projectId)
    const { mutate: requestApproval, isPending } = useRequestApproval()

    const hasPendingApproval = approvals.some(a => a.status === 'PENDING')

    if (!hasRole('PROJECT_LEADER') || hasPendingApproval) return null

    return (
        <button
            onClick={() => {
                console.log('clicked', projectId)
                requestApproval({ projectId, payload: { toPhase: 'EXECUTION' } })
            }}
            disabled={isPending}
            className="inline-flex items-center justify-center rounded-xl bg-[#1d3c4b] px-5 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
            {isPending ? 'Requesting...' : 'Request DL Approval'}
        </button>
    )
}