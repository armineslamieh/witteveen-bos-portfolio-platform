export type ProjectPhase = "New" | "Proposal" | "Execution" | "Evaluation";

export type ProjectComplexity = "Complex" | "Non-complex";

export type ProjectCardProps = {
    code: string;
    name: string;
    phase: ProjectPhase;
    complexity: ProjectComplexity;
    client: string;
    countryFlag: string;
    country: string;
    lead: string;
    lastUpdated: string;
};

const phaseBadgeStyles: Record<ProjectPhase, string> = {
    New: "bg-[#3b82f6] text-white",
    Proposal: "bg-[#8b5cf6] text-white",
    Execution: "bg-[#1D6A8B] text-white",
    Evaluation: "bg-[#f59e0b] text-white",
};

export default function ComponentCard({
                                          code,
                                          name,
                                          phase,
                                          complexity,
                                          client,
                                          countryFlag,
                                          country,
                                          lead,
                                          lastUpdated,
                                      }: ProjectCardProps) {
    return (
        <article className="w-full max-w-[380px] rounded-2xl border border-[#e5e4e7] bg-white p-5 text-left shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-2px_rgba(0,0,0,0.05)]">
            <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-bold tracking-[0.3em] text-[#8390a3]">
                        #{code}
                    </p>

                    <h3 className="mt-1 text-lg font-bold leading-tight text-[#08060d]">
                        {name}
                    </h3>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">
                    <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${phaseBadgeStyles[phase]}`}
                    >
                        {phase}
                    </span>

                    <span className="rounded-full bg-[#e8eef5] px-3 py-1 text-xs font-bold text-[#334155]">
                        {complexity}
                    </span>
                </div>
            </div>

            <div className="space-y-3">
                <div className="rounded-lg bg-[#f4f3ec] px-4 py-3 text-sm">
                    <span className="mr-2 text-xs font-bold uppercase tracking-widest text-[#334155]">
                        Client:
                    </span>

                    <span className="font-medium text-[#08060d]">{client}</span>
                </div>

                <div className="rounded-lg bg-[#f4f3ec] px-4 py-3 text-sm">
                    <span className="mr-2 text-xs font-bold uppercase tracking-widest text-[#334155]">
                        Country:
                    </span>

                    <span className="font-medium text-[#08060d]">
                        {countryFlag} {country}
                    </span>
                </div>

                <div className="rounded-lg bg-[#f4f3ec] px-4 py-3 text-sm">
                    <span className="mr-2 text-xs font-bold uppercase tracking-widest text-[#334155]">
                        Lead:
                    </span>

                    <span className="font-medium text-[#08060d]">{lead}</span>
                </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-[#94a3b8]">
                <span className="rounded-full bg-[#f4f3ec] px-2 py-1 font-bold uppercase tracking-[0.22em] text-[#8390a3]">
                    Last updated
                </span>
                <span>{lastUpdated}</span>
            </div>
        </article>
    );
}
