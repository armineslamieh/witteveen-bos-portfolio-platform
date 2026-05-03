import './App.css'
import { ProjectCardsGrid } from './components/projects/ProjectCard'

function App() {
    return (
        <main className="min-h-screen bg-[#f8f5ee] px-8 py-10">
            <div className="mx-auto max-w-6xl">
                <ProjectCardsGrid />
            </div>
        </main>
    )
}

export default App