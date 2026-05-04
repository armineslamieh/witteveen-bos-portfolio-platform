/**
 * Minimal project shape for client-side dashboard search (issue 10.5).
 * Extend or map API DTOs to this at the dashboard boundary.
 */
export type DashboardProject = {
	clientName: string;
	title: string;
	projectLead: string;
	/** Five-digit code as used in the UI (string or number from API). */
	code: string | number;
};
