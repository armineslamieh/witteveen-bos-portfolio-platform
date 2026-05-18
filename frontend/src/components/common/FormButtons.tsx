type Props = {
    onCancel: () => void
    onSubmit: () => void
    submitLabel?: string
    cancelLabel?: string
}

const FormButtons = ({ onCancel, onSubmit, submitLabel = "Submit Project", cancelLabel = "Cancel" }: Props) => {
    return (
        <div className="flex items-center justify-between pt-4 border-t border-[#d9d2c9]">

            {/* cancel */}
            <button
                type="button"
                onClick={onCancel}
                className="px-5 py-2 rounded-xl border-2 border-[#d9d2c9] text-[#1d3c4b] font-semibold cursor-pointer hover:bg-gray-50"
            >
                {cancelLabel}
            </button>

            {/* submit */}
            <button
                type="submit"
                onClick={onSubmit}
                className="px-5 py-2 rounded-xl bg-[#1d3c4b] text-white font-semibold cursor-pointer hover:opacity-90"
            >
                {submitLabel}
            </button>

        </div>
    )
}

export default FormButtons