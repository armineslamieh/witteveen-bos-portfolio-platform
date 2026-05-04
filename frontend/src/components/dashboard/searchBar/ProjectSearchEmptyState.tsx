export type ProjectSearchEmptyStateProps = {
	title?: string;
	description?: string;
};

export function ProjectSearchEmptyState({
	title = 'No results found',
	description = 'Try a different search or adjust your filters.',
}: ProjectSearchEmptyStateProps) {
	return (
		<div
			className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#3B4A57]/30 bg-[#3B4A57]/5 px-6 py-16 text-center"
			role="status"
		>
			<p className="text-base font-semibold text-[#3B4A57]">{title}</p>
			<p className="mt-2 max-w-md text-sm text-[#3B4A57]/80">{description}</p>
		</div>
	);
}
