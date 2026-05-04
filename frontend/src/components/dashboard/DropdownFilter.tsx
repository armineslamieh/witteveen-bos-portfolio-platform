interface DropdownFilterProps {
    label: string
    options: string[]
    value: string
    onChange: (value: string) => void
}

export default function DropdownFilter({ label, options, value, onChange }: DropdownFilterProps) {
    return (
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">{label}</span>
            <select
                value={value}
                onChange={e => onChange(e.target.value)}
                className="text-sm font-semibold bg-transparent border-none outline-none cursor-pointer"
            >
                {options.map(option => (
                    <option key={option} value={option}>{option}</option>
                ))}
            </select>
        </div>
    )
}