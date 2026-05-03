import type { DashboardProject } from './types';

export type ProjectGridCardProps = {
	project: DashboardProject;
};

export function ProjectGridCard({ project }: ProjectGridCardProps) {
	return (
		<article className="rounded-xl border border-[#3B4A57]/15 bg-white p-4 shadow-sm">
			<h3 className="text-lg font-semibold text-[#3B4A57]">{project.title}</h3>
			<dl className="mt-3 space-y-1 text-sm text-[#3B4A57]/85">
				<div className="flex justify-between gap-2">
					<dt className="font-medium text-[#3B4A57]/70">Client</dt>
					<dd>{project.clientName}</dd>
				</div>
				<div className="flex justify-between gap-2">
					<dt className="font-medium text-[#3B4A57]/70">Lead</dt>
					<dd>{project.projectLead}</dd>
				</div>
				<div className="flex justify-between gap-2">
					<dt className="font-medium text-[#3B4A57]/70">Code</dt>
					<dd className="font-mono tabular-nums">{String(project.code)}</dd>
				</div>
			</dl>
		</article>
	);
}
