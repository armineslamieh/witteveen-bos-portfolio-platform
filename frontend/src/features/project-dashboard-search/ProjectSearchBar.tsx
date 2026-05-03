export type ProjectSearchBarProps = {
	value: string;
	onChange: (value: string) => void;
	id?: string;
	placeholder?: string;
};

export function ProjectSearchBar({
	value,
	onChange,
	id = 'project-dashboard-search',
	placeholder = 'Search by client, title, lead, or project code…',
}: ProjectSearchBarProps) {
	return (
		<div className="w-full max-w-xl">
			<label htmlFor={id} className="sr-only">
				Search projects
			</label>
			<input
				id={id}
				type="search"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				className="w-full rounded-lg border border-[#3B4A57]/25 bg-white px-3 py-2 text-sm text-[#3B4A57] shadow-sm outline-none ring-[#3B4A57]/20 placeholder:text-[#3B4A57]/50 focus:border-[#3B4A57]/40 focus:ring-2"
				autoComplete="off"
			/>
		</div>
	);
}
