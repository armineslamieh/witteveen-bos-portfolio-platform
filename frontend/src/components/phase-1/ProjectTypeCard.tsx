import { Check } from "lucide-react";

type Option = {
    value: string
    title: string
    description: string
}

type Props = {
    selected: string
    onChange: (value: string) => void
}

const options: Option[] = [
    {
        value: "non-complex",
        title: "Non-complex",
        description: "Standard scope",
    },
    {
        value: "complex",
        title: "Complex",
        description: "Extra fields required",
    },
]

const ProjectTypeCard = ({ selected, onChange }: Props) => {
    return (
        <div className="flex flex-col gap-2">

            {/* label */}
            <label
                style={{ letterSpacing: "1.54px" }}
                className="text-[11px] font-bold text-[#3B4A57] uppercase"
            >
                Project Type <span className="text-red-500">*</span>
            </label>

            {/* cards */}
            <div className="flex gap-5 w-full justify-between max-md:flex-col">
                {options.map((option) => (
                    <div
                        key={option.value}
                        onClick={() => onChange(option.value)}
                        className={`p-4 rounded-xl border-2 cursor-pointer relative min-h-[100px] min-w-[200px] w-full
              ${selected === option.value
                            ? "border-accent bg-accent-light"
                            : "border-border bg-white"
                        }`}
                    >
                        {/* checkmark */}
                        {selected === option.value && (
                            <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-accent flex items-center justify-center">
                                <Check size={16} color="white" />
                            </div>
                        )}

                        <p className="font-bold text-[#1d3c4b] pr-8">{option.title}</p>
                        <p className="text-sm text-gray-400">{option.description}</p>
                    </div>
                ))}
            </div>

        </div>
    )
}

export default ProjectTypeCard