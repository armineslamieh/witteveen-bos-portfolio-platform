import type { DashboardProject } from './types';

export type MockDashboardProject = DashboardProject & {
	phase: string;
	country: string;
	complexity: string;
};

/** Local sample data so the preview page can run before the real API exists. */
export const mockDashboardProjects: MockDashboardProject[] = [
	{
		clientName: 'Northwind Traders',
		title: 'Warehouse digitization',
		projectLead: 'Alice Johnson',
		code: '10001',
		phase: 'Discovery',
		country: 'NL',
		complexity: 'High',
	},
	{
		clientName: 'Contoso Foods',
		title: 'Supplier portal MVP',
		projectLead: 'bob smith',
		code: 20456,
		phase: 'Build',
		country: 'DE',
		complexity: 'Medium',
	},
	{
		clientName: 'Fabrikam Logistics',
		title: 'Route optimization pilot',
		projectLead: 'Carlos Ruiz',
		code: '00321',
		phase: 'Discovery',
		country: 'NL',
		complexity: 'Low',
	},
];
