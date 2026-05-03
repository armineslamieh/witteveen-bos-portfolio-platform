type Props = {
    code: string
}

const ProjectCodeField = ({ code }: Props) => {
    return (
        <div className="flex flex-col gap-1">

            {/* label */}
            <label
                style={{ letterSpacing: "1.54px" }}
                className="text-[11px] font-bold text-[#3B4A57] uppercase"
            >
                Project Code
            </label>

            {/* field */}
            <div className="w-full p-3 rounded-lg bg-[#e8e2da] flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="text-[#1d3c4b] font-bold text-lg">#{code}</span>
                    <span className="text-[#b0a89f] text-sm">Auto-generated</span>
                </div>

                {/* badge */}
                <span className="text-[11px] font-bold text-[#3B4A57] border border-[#d9d2c9] rounded px-2 py-1 tracking-widest">
          AUTO
        </span>
            </div>

        </div>
    )
}

export default ProjectCodeField