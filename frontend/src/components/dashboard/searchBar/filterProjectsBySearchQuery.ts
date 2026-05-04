import type { DashboardProject } from './types';

function searchableFields(project: DashboardProject): string[] {
	return [
		project.clientName,
		project.title,
		project.projectLead,
		String(project.code ?? ''),
	];
}

/**
 * Case-insensitive client-side match on client name, title, project lead, and project code.
 * Empty / whitespace query returns the input list unchanged (so other filters still apply).
 */
export function filterProjectsBySearchQuery<T extends DashboardProject>(
	projects: T[],
	rawQuery: string,
): T[] {
	const q = rawQuery.trim().toLowerCase();
	if (!q) return projects;

	return projects.filter((project) =>
		searchableFields(project).some((field) => field.toLowerCase().includes(q)),
	);
}
