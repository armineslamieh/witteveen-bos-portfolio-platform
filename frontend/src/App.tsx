import { NewProjectPage } from './features/project-dashboard-search/NewProjectPage'
import { ProjectsDashboardSearchPreview } from './features/project-dashboard-search'

function normalizePath(pathname: string): string {
	const trimmed = pathname.replace(/\/+$/, '')
	return trimmed === '' ? '/' : trimmed
}

function App() {
	const path = normalizePath(window.location.pathname)
	if (path === '/projects/new') {
		return <NewProjectPage />
	}
	return <ProjectsDashboardSearchPreview />
}

export default App
