import { useState } from 'react'
import DropdownFilter from '../components/dashboard/DropdownFilter.tsx'
import ComponentCard from '../components/dashboard/ComponentCard.tsx'
import SearchBar from '../components/dashboard/SearchBar'
import NewProjectButton from '../components/dashboard/NewProjectButton'
import PhaseFilterTabs from '../components/dashboard/PhaseFilterTabs'
import type { PhaseFilterValue, PhaseCounts } from '../components/dashboard/PhaseFilterTabs'
import Header from '../components/dashboard/Header'

const dummyProjects = [
    { code: 24817, title: 'A16 Highway Extension', phase: 'New', clientName: 'RWS', country: 'Netherlands', projectLead: 'W. van Dijk', complexity: 'Complex' },
    { code: 24803, title: 'Rotterdam Harbour Expansion', phase: 'Execution', clientName: 'Port of Rotterdam', country: 'Netherlands', projectLead: 'M. de Vries', complexity: 'Complex' },
    { code: 24791, title: 'Ghent Water Treatment Study', phase: 'Proposal', clientName: 'Stad Gent', country: 'Belgium', projectLead: 'A. Jansen', complexity: 'Non-complex' },
    { code: 24788, title: 'A2 Bridge Renovation', phase: 'Execution', clientName: 'Rijkswaterstaat', country: 'Netherlands', projectLead: 'T. Hendriks', complexity: 'Complex' },
    { code: 24764, title: 'Antwerp Flood Defence Masterplan', phase: 'New', clientName: 'Vlaamse Waterweg', country: 'Belgium', projectLead: 'L. Bakker', complexity: 'Complex' },
    { code: 24752, title: 'Delft Campus Sustainability Audit', phase: 'Evaluation', clientName: 'TU Delft', country: 'Netherlands', projectLead: 'M. de Vries', complexity: 'Non-complex' },
] as const

export default function ProjectsPage() {
    const [selectedCountry, setSelectedCountry] = useState('All')
    const [selectedComplexity, setSelectedComplexity] = useState('All')
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedPhase, setSelectedPhase] = useState<PhaseFilterValue>('All Phases')

    const countries = ['All', ...Array.from(new Set(dummyProjects.map((p) => p.country)))]
    const complexities = ['All', ...Array.from(new Set(dummyProjects.map((p) => p.complexity)))]

    const q = searchQuery.trim().toLowerCase()

    const phaseCounts = {
        'All Phases': dummyProjects.length,
        'New': dummyProjects.filter(p => p.phase === 'New').length,
        'Proposal': dummyProjects.filter(p => p.phase === 'Proposal').length,
        'Execution': dummyProjects.filter(p => p.phase === 'Execution').length,
        'Evaluation': dummyProjects.filter(p => p.phase === 'Evaluation').length,
    } as PhaseCounts

    const filteredProjects = dummyProjects.filter((project) => {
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
            <Header />
            <div className="p-8">
                <div className="mb-2 mt-2 flex items-center justify-between gap-4">
                    <h1 className="text-2xl font-bold">All Projects</h1>
                    <NewProjectButton/>
                </div>

                <div className="flex justify-center mb-8">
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
                            countries={countries}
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

                {filteredProjects.length === 0 ? (
                    <div className="text-center text-gray-500 mt-20">
                        <p className="text-lg">No projects match the selected filters.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredProjects.map((project) => {
                            const flagMap: Record<string, string> = {
                                Netherlands: '🇳🇱',
                                Belgium: '🇧🇪',
                            }
                            return (
                                <ComponentCard
                                    key={project.code}
                                    code={String(project.code)}
                                    name={project.title}
                                    phase={project.phase}
                                    complexity={project.complexity}
                                    client={project.clientName}
                                    countryFlag={flagMap[project.country] ?? ''}
                                    country={project.country}
                                    lead={project.projectLead}
                                    lastUpdated={'Last update tracking — sprint 2'}
                                />
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}