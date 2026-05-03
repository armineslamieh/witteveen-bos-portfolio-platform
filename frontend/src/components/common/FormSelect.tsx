import { ChevronDown } from "lucide-react";

type Option = {
    label: string
    value: string
}

type Props = {
    label: string
    value: string
    onChange: (value: string) => void
    options: Option[]
    placeholder?: string
    required?: boolean
}



const FormSelect = ({ label, value, onChange, options, placeholder, required }: Props) => {
    return (
        <div className="flex flex-col gap-1 flex-1">

            {/* label */}
            <label
                style={{ letterSpacing: "1.54px" }}
                className="text-[11px] font-bold text-[#3B4A57] uppercase"
            >
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            {/* select wrapper */}
            <div className="relative">
                <select
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#e8e2da] border border-transparent outline-none focus:border-accent text-[#1d3c4b] appearance-none cursor-pointer pr-10"
                >
                    {placeholder && (
                        <option value="" disabled>
                            {placeholder}
                        </option>
                    )}
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>

                {/* icon */}
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <ChevronDown size={18} color="#3B4A57" />
                </div>
            </div>

        </div>
    )
}

export default FormSelect