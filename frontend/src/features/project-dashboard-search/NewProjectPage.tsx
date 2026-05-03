/**
 * Placeholder for the “create project” flow. Teammates can replace the body with a real form later.
 */
export function NewProjectPage() {
	return (
		<div className="min-h-screen bg-(--color-bg-main) px-4 py-10 text-[#3B4A57]">
			<div className="mx-auto max-w-lg rounded-xl border border-(--color-border) bg-white p-8 shadow-sm">
				<h1 className="text-2xl font-bold text-(--color-sidebar)">New project</h1>
				<p className="mt-3 text-sm leading-relaxed text-[#3B4A57]/85">
					Create-project form goes here (I will add it with the next Issue branch push).
				</p>
				<p className="mt-4">
					<a
						href="/"
						className="text-sm font-semibold text-(--color-accent) underline-offset-2 hover:underline"
					>
						← Back to projects
					</a>
				</p>
			</div>
		</div>
	);
}
