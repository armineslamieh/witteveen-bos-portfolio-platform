type Props = {
    selected: string
    onChange: (value: string) => void
}

const options = ["Low", "Medium", "High", "Very High"]

const ComplexityRating = ({ selected, onChange }: Props) => {
    return (
        <div className="flex flex-col gap-2">

            {/* label */}
            <label
                style={{ letterSpacing: "1.54px" }}
                className="text-[11px] font-bold text-[#3B4A57] uppercase"
            >
                Complexity Rating <span className="text-red-500">*</span>
            </label>

            {/* cards */}
            <div className="flex gap-3">
                {options.map((option) => (
                    <div
                        key={option}
                        onClick={() => onChange(option)}
                        className={`flex-1 py-3 rounded-xl border-2 cursor-pointer flex items-center justify-center font-bold text-[#1d3c4b]
              ${selected === option
                            ? "border-accent bg-accent-light"
                            : "border-border bg-white"
                        }`}
                    >
                        {option}
                    </div>
                ))}
            </div>

        </div>
    )
}

export default ComplexityRating