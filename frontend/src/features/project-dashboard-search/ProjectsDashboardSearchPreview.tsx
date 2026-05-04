import { useState } from 'react';

import { NewProjectRequestButton } from './NewProjectRequestButton';
import { ProjectGridCard } from './ProjectGridCard';
import { ProjectSearchBar } from './ProjectSearchBar';
import { ProjectSearchEmptyState } from './ProjectSearchEmptyState';
import { mockDashboardProjects } from './mockDashboardProjects';
import { useFilteredProjectsBySearch } from './useFilteredProjectsBySearch';

/**
 * Demo strip: new-request button + search + grid (no phase/country/complexity UI — owned on dashboard branch).
 */
export function ProjectsDashboardSearchPreview() {
	const [searchQuery, setSearchQuery] = useState('');

	const visibleProjects = useFilteredProjectsBySearch(mockDashboardProjects, searchQuery);

	return (
		<div className="min-h-screen bg-(--color-bg-main) px-4 py-8 text-[#3B4A57]">
			<div className="mx-auto flex max-w-5xl flex-col gap-6">
				<header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<h1 className="text-2xl font-bold tracking-wide text-(--color-sidebar) uppercase">
						Projects
					</h1>
					<NewProjectRequestButton />
				</header>

				<section className="flex flex-col gap-4">
					<ProjectSearchBar value={searchQuery} onChange={setSearchQuery} />
					{visibleProjects.length === 0 ? (
						<ProjectSearchEmptyState />
					) : (
						<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
							{visibleProjects.map((project) => (
								<ProjectGridCard key={`${project.code}-${project.title}`} project={project} />
							))}
						</div>
					)}
				</section>
			</div>
		</div>
	);
}
