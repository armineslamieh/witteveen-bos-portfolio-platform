import { useMemo } from 'react';

import { filterProjectsBySearchQuery } from './filterProjectsBySearchQuery';
import type { DashboardProject } from './types';

/**
 * Apply search on top of a list already narrowed by phase / country / complexity (or any prior filters).
 */
export function useFilteredProjectsBySearch<T extends DashboardProject>(
	projects: T[],
	searchQuery: string,
): T[] {
	return useMemo(
		() => filterProjectsBySearchQuery(projects, searchQuery),
		[projects, searchQuery],
	);
}
