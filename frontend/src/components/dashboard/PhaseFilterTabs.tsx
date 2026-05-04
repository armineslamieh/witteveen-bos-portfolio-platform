import type { ProjectPhase } from './ComponentCard'
import './PhaseFilterTabs.css'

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
        <nav className="phase-filter-tabs" aria-label="Project phase filters">
            {phaseTabs.map((phase) => {
                const isActive = selectedPhase === phase

                return (
                    <button
                        key={phase}
                        type="button"
                        className={`phase-filter-tab ${
                            isActive ? 'phase-filter-tab--active' : ''
                        }`}
                        onClick={() => onPhaseChange(phase)}
                    >
                        <span>{phase}</span>
                        <span className="phase-filter-tab__count">
                            {phaseCounts[phase]}
                        </span>
                    </button>
                )
            })}
        </nav>
    )
}