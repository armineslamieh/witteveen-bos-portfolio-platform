type ProjectPhase = "New" | "Proposal" | "Execution" | "Evaluation";

type ProjectComplexity = "Complex" | "Non-complex";

type ProjectCardData = {
    code: number;
    name: string;
    phase: ProjectPhase;
    complexity: ProjectComplexity;
    client: string;
    country: string;
    countryFlag: string;
    lead: string;
    lastUpdated: string;
};

const projects: ProjectCardData[] = [
    {
        code: 24817,
        name: "A16 Highway Extension",
        phase: "New",
        complexity: "Complex",
        client: "RWS",
        country: "Netherlands",
        countryFlag: "🇳🇱",
        lead: "W. van Dijk",
        lastUpdated: "Last update tracking — sprint 2",
    },
    {
        code: 24803,
        name: "Rotterdam Harbour Expansion",
        phase: "Execution",
        complexity: "Complex",
        client: "Port of Rotterdam",
        country: "Netherlands",
        countryFlag: "🇳🇱",
        lead: "M. de Vries",
        lastUpdated: "Last update tracking — sprint 2",
    },
    {
        code: 24791,
        name: "Ghent Water Treatment Study",
        phase: "Proposal",
        complexity: "Non-complex",
        client: "Stad Gent",
        country: "Belgium",
        countryFlag: "🇧🇪",
        lead: "A. Jansen",
        lastUpdated: "Last update tracking — sprint 2",
    },
    {
        code: 24788,
        name: "A2 Bridge Renovation",
        phase: "Execution",
        complexity: "Complex",
        client: "Rijkswaterstaat",
        country: "Netherlands",
        countryFlag: "🇳🇱",
        lead: "T. Hendriks",
        lastUpdated: "Last update tracking — sprint 2",
    },
    {
        code: 24764,
        name: "Antwerp Flood Defence Masterplan",
        phase: "New",
        complexity: "Complex",
        client: "Vlaamse Waterweg",
        country: "Belgium",
        countryFlag: "🇧🇪",
        lead: "L. Bakker",
        lastUpdated: "Last update tracking — sprint 2",
    },
    {
        code: 24752,
        name: "Delft Campus Sustainability Audit",
        phase: "Evaluation",
        complexity: "Non-complex",
        client: "TU Delft",
        country: "Netherlands",
        countryFlag: "🇳🇱",
        lead: "M. de Vries",
        lastUpdated: "Last update tracking — sprint 2",
    },
];

const phaseBadgeStyles: Record<ProjectPhase, string> = {
    New: "bg-[#3b82f6] text-white",
    Proposal: "bg-[#8b5cf6] text-white",
    Execution: "bg-[#1D6A8B] text-white",
    Evaluation: "bg-[#f59e0b] text-white",
};


export function ProjectCardsGrid() {
    return (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
                <ProjectCard key={project.code} project={project} />
            ))}
        </section>
    );
}

type ProjectCardProps = {
    project: ProjectCardData;
};

function ProjectCard({ project }: ProjectCardProps) {
    return (
        <article className="text-left rounded-xl border border-[#e5e4e7] bg-white p-5 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-2px_rgba(0,0,0,0.05)]">
            <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-bold tracking-widest text-[#8390a3]">
                        #{project.code}
                    </p>

                    <h3 className="mt-1 text-lg font-bold leading-tight text-[#08060d]">
                        {project.name}
                    </h3>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">
          <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${phaseBadgeStyles[project.phase]}`}
          >
            {project.phase}
          </span>

                    <span className="rounded-full bg-[#e8eef5] px-3 py-1 text-xs font-bold text-[#334155]">
            {project.complexity}
          </span>
                </div>
            </div>

            <div className="space-y-3">
                <ProjectInfoRow label="Client" value={project.client} />

                <ProjectInfoRow
                    label="Country"
                    value={`${project.countryFlag} ${project.country}`}
                />

                <ProjectInfoRow label="Lead" value={project.lead} />
            </div>

            <div className="mt-4 text-xs text-[#94a3b8]">
                <span>{project.lastUpdated}</span>
            </div>
        </article>
    );
}

type ProjectInfoRowProps = {
    label: string;
    value: string;
};


function ProjectInfoRow({ label, value }: ProjectInfoRowProps) {
    return (
        <div className="rounded-lg bg-[#f4f3ec] px-4 py-3 text-sm">
      <span className="mr-2 text-xs font-bold uppercase tracking-widest text-[#334155]">
        {label}:
      </span>

            <span className="font-medium text-[#08060d]">{value}</span>
        </div>
    );
}