import type { ProjectPhase } from './ComponentCard'

export type PhaseFilterValue = 'All Phases' | ProjectPhase

export type PhaseCounts = Record<PhaseFilterValue, number>

type PhaseFilterTabsProps = {
    selectedPhase: PhaseFilterValue
    phaseCounts: PhaseCounts
    onPhaseChange: (phase: PhaseFilterValue) => void
}

const phaseTabs: PhaseFilterValue[] = [
    'All Phases',
    'New',
    'Proposal',
    'Execution',
    'Evaluation',
]

export default function PhaseFilterTabs({
                                            selectedPhase,
                                            phaseCounts,
                                            onPhaseChange,
                                        }: PhaseFilterTabsProps) {
    return (
        <nav
            className="flex h-16 items-center gap-8 border-b border-[#d7d7d7]"
            aria-label="Project phase filters"
        >
            {phaseTabs.map((phase) => {
                const isActive = selectedPhase === phase

                return (
                    <button
                        key={phase}
                        type="button"
                        onClick={() => onPhaseChange(phase)}
                        className={`relative flex h-16 items-center gap-2.5 border-0 bg-transparent p-0 text-base font-medium transition-colors ${
                            isActive
                                ? 'text-[#284f7c]'
                                : 'text-[#8a8a8a] hover:text-[#284f7c]'
                        }`}
                    >
                        <span>{phase}</span>

                        <span
                            className={`min-w-6 rounded-full px-2 py-0.5 text-center text-[13px] font-bold ${
                                isActive
                                    ? 'bg-[#284f7c] text-white'
                                    : 'bg-[#d9dcdf] text-[#5c636a]'
                            }`}
                        >
                            {phaseCounts[phase]}
                        </span>

                        {isActive && (
                            <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#284f7c]" />
                        )}
                    </button>
                )
            })}
        </nav>
    )
}