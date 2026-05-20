
type StepStatus = "completed" | "active" | "inactive";

interface Step {
  label: string;
  status: StepStatus;
}

interface PhaseTabProps {
  steps: Step[];
}

export default function PhaseTab({ steps }: PhaseTabProps) {
  return (
    <div className="flex justify-center w-full">
      <div className="flex items-center w-full max-w-4xl px-4 py-2">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          return (
            <div key={step.label} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-semibold transition-all
                    ${step.status === "completed" ? "bg-teal-700 text-white" : ""}
                    ${step.status === "active" ? "bg-teal-700 text-white" : ""}
                    ${step.status === "inactive" ? "bg-white border-2 border-gray-300 text-gray-400" : ""}
                  `}
                >
                  {step.status === "completed" ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="white"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </div>
                <span
                  className={`text-xs mt-1 whitespace-nowrap
                    ${step.status === "inactive" ? "text-gray-400" : "text-gray-700 font-medium"}
                  `}
                >
                  {step.label}
                </span>
              </div>

              {!isLast && (
                <div
                  className={`flex-1 h-[2px] mx-2 mt-4
                    ${step.status === "completed" ? "bg-teal-700" : "bg-gray-200"}
                  `}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}