interface FilterButtonProps {
    countries: string[]
    complexities: string[]
    selectedCountry: string
    selectedComplexity: string
    onCountryChange: (value: string) => void
    onComplexityChange: (value: string) => void
}

export default function FilterButton({
                                         countries,
                                         complexities,
                                         selectedCountry,
                                         selectedComplexity,
                                         onCountryChange,
                                         onComplexityChange,
                                     }: FilterButtonProps) {
    const activeCount = (selectedCountry !== 'All' ? 1 : 0) + (selectedComplexity !== 'All' ? 1 : 0)

    return (
        <details className="relative flex-shrink-0 group">
            <summary className={`flex cursor-pointer list-none items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition-colors ${
                activeCount > 0
                    ? 'border-[#284f7c] bg-[#284f7c] text-white'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-[#284f7c] hover:text-[#284f7c]'
            }`}>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h18M7 12h10M11 20h2" />
                </svg>
                <span>Filter</span>
                {activeCount > 0 && (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#284f7c]">
                        {activeCount}
                    </span>
                )}
            </summary>

            <div className="absolute left-0 top-full z-50 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
                <div className="mb-4">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Country
                    </label>
                    <select
                        value={selectedCountry}
                        onChange={(e) => onCountryChange(e.target.value)}
                        className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium outline-none focus:border-[#284f7c]"
                    >
                        {countries.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Complexity
                    </label>
                    <select
                        value={selectedComplexity}
                        onChange={(e) => onComplexityChange(e.target.value)}
                        className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium outline-none focus:border-[#284f7c]"
                    >
                        {complexities.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>

                {activeCount > 0 && (
                    <button
                        type="button"
                        onClick={() => { onCountryChange('All'); onComplexityChange('All') }}
                        className="mt-4 w-full rounded-lg border border-gray-200 py-1.5 text-xs font-medium text-gray-500 hover:border-red-300 hover:text-red-500 transition-colors"
                    >
                        Clear filters
                    </button>
                )}
            </div>
        </details>
    )
}