import { useState } from 'react'
import DropdownFilter from '../../components/DropdownFilter'

const dummyProjects = [
    { id: 24817, name: 'A16 Highway Extension', phase: 'New', client: 'RWS', country: 'Netherlands', lead: 'W. van Dijk', complexity: 'Complex' },
    { id: 24803, name: 'Rotterdam Harbour Expansion', phase: 'Execution', client: 'Port of Rotterdam', country: 'Netherlands', lead: 'M. de Vries', complexity: 'Complex' },
    { id: 24791, name: 'Ghent Water Treatment Study', phase: 'Proposal', client: 'Stad Gent', country: 'Belgium', lead: 'A. Jansen', complexity: 'Non-complex' },
    { id: 24788, name: 'A2 Bridge Renovation', phase: 'Execution', client: 'Rijkswaterstaat', country: 'Netherlands', lead: 'T. Hendriks', complexity: 'Complex' },
    { id: 24764, name: 'Antwerp Flood Defence Masterplan', phase: 'New', client: 'Vlaamse Waterweg', country: 'Belgium', lead: 'L. Bakker', complexity: 'Complex' },
    { id: 24752, name: 'Delft Campus Sustainability Audit', phase: 'Evaluation', client: 'TU Delft', country: 'Netherlands', lead: 'M. de Vries', complexity: 'Non-complex' },
]

export default function ProjectsPage() {
    const [selectedCountry, setSelectedCountry] = useState('All')
    const [selectedComplexity, setSelectedComplexity] = useState('All')

    const countries = ['All', ...Array.from(new Set(dummyProjects.map(p => p.country)))]
    const complexities = ['All', ...Array.from(new Set(dummyProjects.map(p => p.complexity)))]

    const filteredProjects = dummyProjects.filter(project => {
        const matchesCountry = selectedCountry === 'All' || project.country === selectedCountry
        const matchesComplexity = selectedComplexity === 'All' || project.complexity === selectedComplexity
        return matchesCountry && matchesComplexity
    })

    return (
        <div className="min-h-screen bg-[#F0EDE8] p-8">
            <h1 className="text-2xl font-bold mb-6">All Projects</h1>

            <div className="flex justify-end gap-4 mb-6">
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

            {filteredProjects.length === 0 ? (
                <div className="text-center text-gray-500 mt-20">
                    <p className="text-lg">No projects match the selected filters.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredProjects.map(project => (
                        <div key={project.id} className="border rounded-lg p-4 bg-white shadow-sm">
                            <p className="text-sm text-gray-500">#{project.id}</p>
                            <h2 className="font-semibold text-lg">{project.name}</h2>
                            <p>{project.phase}</p>
                            <p>{project.client}</p>
                            <p>{project.country}</p>
                            <p>{project.lead}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}