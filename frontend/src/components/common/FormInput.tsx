type Props = {
    label: string
    value: string
    onChange: (value: string) => void
    placeholder?: string
    required?: boolean
    className?: string
}

const FormInput = ({ label, value, onChange, placeholder, required, className }: Props) => {
    return (
        <div className="flex flex-col gap-1">

            {/* label */}
            <label
                style={{ letterSpacing: "1.54px" }}
                className="text-[11px] font-bold text-[#3B4A57] uppercase"
            >
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            {/* input */}
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className={`w-full p-3 rounded-lg bg-[#e8e2da] border border-transparent outline-none 
                focus:border-accent text-[#1d3c4b] placeholder:text-[#b0a89f] ${className}`}
            />

        </div>
    )
}

export default FormInput