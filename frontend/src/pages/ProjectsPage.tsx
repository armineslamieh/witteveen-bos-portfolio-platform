import { useState } from 'react'
import DropdownFilter from '../components/dashboard/DropdownFilter.tsx'
import ComponentCard from '../components/dashboard/ComponentCard.tsx'
import SearchBar from '../components/dashboard/SearchBar'
import NewProjectButton from '../components/dashboard/NewProjectButton'
import PhaseFilterTabs from '../components/dashboard/PhaseFilterTabs'
import type { PhaseFilterValue, PhaseCounts } from '../components/dashboard/PhaseFilterTabs'
import Header from '../components/dashboard/Header'
import { COUNTRY_OPTIONS } from '../constants/countries'
import { getFlagSrc } from '../constants/flags'
import { useProjects } from '../hooks/useProjects'

type DashboardProject = {
    id: number
    code: string
    title: string
    phase: 'New' | 'Proposal' | 'Execution' | 'Evaluation'
    clientName: string
    country: string
    projectLead: string
    complexity: 'Complex' | 'Non-complex'
}

const phaseDisplayMap: Record<string, DashboardProject['phase'] | null> = {
    NEW_REQUEST: 'New',
    PROPOSAL: 'Proposal',
    EXECUTION: 'Execution',
    EVALUATION: 'Evaluation',
    DONE: null,
}

export default function ProjectsPage() {
    const [selectedCountry, setSelectedCountry] = useState('All')
    const [selectedComplexity, setSelectedComplexity] = useState('All')
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedPhase, setSelectedPhase] = useState<PhaseFilterValue>('All Phases')

    const { data: projects = [], isLoading, error } = useProjects()

    const dashboardProjects: DashboardProject[] = projects
        .map((project) => {
            const mappedPhase = phaseDisplayMap[project.phase]

            if (!mappedPhase) {
                return null
            }

            return {
                id: project.id,
                code: project.code,
                title: project.name,
                phase: mappedPhase,
                clientName: project.client,
                country: project.country,
                projectLead: project.lead,
                complexity: project.complexity ? 'Complex' : 'Non-complex',
            }
        })
        .filter((project): project is DashboardProject => project !== null)

    const complexities = ['All', ...Array.from(new Set(dashboardProjects.map((p) => p.complexity)))]
    const countries = [{ label: 'All', value: 'All' }, ...COUNTRY_OPTIONS]

    const q = searchQuery.trim().toLowerCase()

    const phaseCounts = {
        'All Phases': dashboardProjects.length,
        'New': dashboardProjects.filter(p => p.phase === 'New').length,
        'Proposal': dashboardProjects.filter(p => p.phase === 'Proposal').length,
        'Execution': dashboardProjects.filter(p => p.phase === 'Execution').length,
        'Evaluation': dashboardProjects.filter(p => p.phase === 'Evaluation').length,
    } as PhaseCounts

    const filteredProjects = dashboardProjects.filter((project) => {
        const matchesCountry = selectedCountry === 'All' || project.country === selectedCountry
        const matchesComplexity = selectedComplexity === 'All' || project.complexity === selectedComplexity
        const matchesPhase = selectedPhase === 'All Phases' || project.phase === selectedPhase

        const matchesSearch =
            !q ||
            [String(project.code), project.title, project.clientName, project.projectLead]
                .map((s) => String(s).toLowerCase())
                .some((s) => s.includes(q))

        return matchesCountry && matchesComplexity && matchesPhase && matchesSearch
    })

    return (
        <div className="min-h-screen bg-[#F0EDE8]">
            <Header title={'Projects'}/>
            <div className="p-8">
                <div className="mt-2 flex items-center justify-between gap-4">
                    <h1 className="text-2xl font-bold">All Projects</h1>
                    <NewProjectButton/>
                </div>

                <div className="flex justify-center mb-12">
                    <PhaseFilterTabs
                        selectedPhase={selectedPhase}
                        phaseCounts={phaseCounts}
                        onPhaseChange={setSelectedPhase}
                    />
                </div>

                <div className="grid grid-cols-3 items-center mb-6">
                    <div className="flex items-center gap-2">
                        <SearchBar value={searchQuery} onChange={setSearchQuery} />
                        <DropdownFilter
                            countries={countries as any}
                            complexities={complexities}
                            selectedCountry={selectedCountry}
                            selectedComplexity={selectedComplexity}
                            onCountryChange={setSelectedCountry}
                            onComplexityChange={setSelectedComplexity}
                        />
                    </div>
                    <div className="flex justify-end gap-4">
                        {/* dropdowns go here later */}
                    </div>
                </div>

                {isLoading && (
                    <div className="text-center text-gray-500 mt-20">
                        <p className="text-lg">Loading projects...</p>
                    </div>
                )}

                {error && (
                    <div className="text-center text-red-600 mt-20">
                        <p className="text-lg">Could not load projects from backend.</p>
                    </div>
                )}

                {!isLoading && !error && filteredProjects.length === 0 ? (
                    <div className="text-center text-gray-500 mt-20">
                        <p className="text-lg">No projects match the selected filters.</p>
                    </div>
                ) : !isLoading && !error ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredProjects.map((project) => {
                            const countryMeta = COUNTRY_OPTIONS.find(c => c.value === project.country)
                            const isoCode = countryMeta?.iso || ''
                            return (
                                <ComponentCard
                                    key={project.code}
                                    code={String(project.code)}
                                    name={project.title}
                                    phase={project.phase}
                                    complexity={project.complexity}
                                    client={project.clientName}
                                    countryFlag={getFlagSrc(project.country)}
                                    countryEmoji={isoCode}
                                    country={project.country}
                                    lead={project.projectLead}
                                    projectId={String(project.id)}
                                />
                            )
                        })}
                    </div>
                ) : null}
            </div>
        </div>
    )
}