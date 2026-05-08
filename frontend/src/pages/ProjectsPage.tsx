import { useState } from 'react'
import DropdownFilter from '../components/dashboard/DropdownFilter.tsx'
import ComponentCard from '../components/dashboard/ComponentCard.tsx'
import SearchBar from '../components/dashboard/SearchBar'
import NewProjectButton from '../components/dashboard/NewProjectButton'
import Header from '../components/dashboard/Header'

const dummyProjects = [
    { code: 24817, title: 'A16 Highway Extension', phase: 'New', clientName: 'RWS', country: 'Netherlands', projectLead: 'W. van Dijk', complexity: 'Complex' },
    { code: 24803, title: 'Rotterdam Harbour Expansion', phase: 'Execution', clientName: 'Port of Rotterdam', country: 'Netherlands', projectLead: 'M. de Vries', complexity: 'Complex' },
    { code: 24791, title: 'Ghent Water Treatment Study', phase: 'Proposal', clientName: 'Stad Gent', country: 'Belgium', projectLead: 'A. Jansen', complexity: 'Non-complex' },
    { code: 24788, title: 'A2 Bridge Renovation', phase: 'Execution', clientName: 'Rijkswaterstaat', country: 'Netherlands', projectLead: 'T. Hendriks', complexity: 'Complex' },
    { code: 24764, title: 'Antwerp Flood Defence Masterplan', phase: 'New', clientName: 'Vlaamse Waterweg', country: 'Belgium', projectLead: 'L. Bakker', complexity: 'Complex' },
    { code: 24752, title: 'Delft Campus Sustainability Audit', phase: 'Evaluation', clientName: 'TU Delft', country: 'Netherlands', projectLead: 'M. de Vries', complexity: 'Non-complex' },
]

export default function ProjectsPage() {
    const [selectedCountry, setSelectedCountry] = useState('All')
    const [selectedComplexity, setSelectedComplexity] = useState('All')
    const [searchQuery, setSearchQuery] = useState('')

    const countries = ['All', ...Array.from(new Set(dummyProjects.map((p) => p.country)))]
    const complexities = ['All', ...Array.from(new Set(dummyProjects.map((p) => p.complexity)))]

    const q = searchQuery.trim().toLowerCase()
    const filteredProjects = dummyProjects.filter((project) => {
        const matchesCountry = selectedCountry === 'All' || project.country === selectedCountry
        const matchesComplexity = selectedComplexity === 'All' || project.complexity === selectedComplexity

        const matchesSearch =
            !q ||
            [String(project.code), project.title, project.clientName, project.projectLead]
                .map((s) => String(s).toLowerCase())
                .some((s) => s.includes(q))

        return matchesCountry && matchesComplexity && matchesSearch
    })

    return (
        <div className="min-h-screen bg-[#F0EDE8] p-8">
            <Header />
            <div className="mb-6 mt-2 flex items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">All Projects</h1>
                <NewProjectButton />
            </div>

            <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex-1">
                    <SearchBar
                        value={searchQuery}
                        onChange={setSearchQuery}
                    />
                </div>

                <div className="flex-shrink-0 flex items-center gap-4">
                <DropdownFilter
                    label="Country"
                    options={countries}
                    value={selectedCountry}
                    onChange={setSelectedCountry}
                />
                <DropdownFilter
                    label="Complexity"
                    options={complexities}
                    value={selectedComplexity}
                    onChange={setSelectedComplexity}
                />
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
                                phase={project.phase as any}
                                complexity={project.complexity as any}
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
    )
}