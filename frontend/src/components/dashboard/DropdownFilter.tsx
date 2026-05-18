import Select from 'react-select'
import { ChevronDown } from 'lucide-react'
import { getFlagSrc } from '../../constants/flags'

// Combobox was removed — using react-select for rich options

interface CountryOption {
    label: string
    value: string
    iso?: string
    emoji?: string
}

interface FilterButtonProps {
    countries: CountryOption[]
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
                    <Select
                        options={countries}
                        getOptionValue={(o: CountryOption) => o.value}
                        formatOptionLabel={(option: CountryOption, { context }: any) => {
                            const isSingle = context === 'value'
                            return (
                                <div className={`flex items-center gap-2 ${isSingle ? 'text-sm' : ''}`}>
                                    {option.iso && getFlagSrc(option.iso) ? (
                                        <img src={getFlagSrc(option.iso)} alt={option.label} className="h-4 w-6 object-cover" />
                                    ) : null}
                                    {option.emoji ? <span>{option.emoji}</span> : null}
                                    <span>{option.label}</span>
                                </div>
                            )
                        }}
                        value={countries.find((c) => c.value === selectedCountry) ?? null}
                        onChange={(opt: any) => onCountryChange(opt ? opt.value : 'All')}
                        classNamePrefix="react-select"
                        isSearchable={false}
                        styles={{
                            control: (provided) => ({
                                ...provided,
                                minHeight: 'auto',
                                borderRadius: 8,
                                borderColor: 'transparent',
                                backgroundColor: '#e8e2da',
                                padding: '6px 10px',
                                boxShadow: 'none',
                            }),
                            valueContainer: (provided) => ({ ...provided, padding: 0 }),
                            indicatorsContainer: (provided) => ({ ...provided, padding: 0, marginRight: 6 }),
                            singleValue: (provided) => ({ ...provided, color: '#1d3c4b' }),
                            placeholder: (provided) => ({ ...provided, color: '#b0a89f' }),
                            menu: (provided) => ({ ...provided, borderRadius: 8, overflow: 'hidden' }),
                            option: (provided, state) => ({
                                ...provided,
                                backgroundColor: state.isSelected ? '#f4f3ec' : provided.backgroundColor,
                                color: '#1f2933',
                                padding: '8px 12px',
                            }),
                        }}
                        components={{ DropdownIndicator: () => (
                            <div className="pr-2"><ChevronDown size={16} color="#3B4A57" /></div>
                        ) }}
                    />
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