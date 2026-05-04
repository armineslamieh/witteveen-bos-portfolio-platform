export type NewProjectRequestButtonProps = {
	/** When your app has a route, set this (e.g. `/projects/new`). */
	href?: string;
	onClick?: () => void;
	label?: string;
};

/**
 * Primary action for creating a new project (#10.6).
 * Uses a link by default so it works without react-router; swap for `<Link>` when routing exists.
 */
export function NewProjectRequestButton({
	href = '/projects/new',
	onClick,
	label = 'New project',
}: NewProjectRequestButtonProps) {
	const className =
		'inline-flex items-center justify-center rounded-lg bg-(--color-btn-primary) px-4 py-2 text-sm font-semibold text-white shadow-sm outline-none transition hover:opacity-95 focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-2';

	if (onClick) {
		return (
			<button type="button" className={className} onClick={onClick}>
				{label}
			</button>
		);
	}

	return (
		<a href={href} className={className}>
			{label}
		</a>
	);
}
