import { ArrowRight, Link as LinkIcon, MapPin, Users, Pencil } from 'lucide-react';
import type { Project } from '../../api/projects';

type Props = {
  project: Project;
  onRequestProposal?: () => void;
  isProjectLeader?: boolean;
};

const phaseSteps = ['NEW_REQUEST', 'PROPOSAL', 'EXECUTION', 'EVALUATION'] as const;

const phaseLabels: Record<(typeof phaseSteps)[number], string> = {
  NEW_REQUEST: 'New Request',
  PROPOSAL: 'Proposal',
  EXECUTION: 'Execution',
  EVALUATION: 'Evaluation',
};

function SectionCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#e5e4e7] bg-white shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-2px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-between gap-4 border-b border-[#e5e4e7] px-5 py-4">
        <h3 className="text-base font-semibold text-[#1f2933]">{title}</h3>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function FieldRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[#f4f3ec] px-4 py-3">
      <p className="text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">{label}</p>
      <p className="mt-1 text-sm font-semibold text-[#1f2933]">{value}</p>
    </div>
  );
}

export default function NewProjectWorkspace({ project, onRequestProposal, isProjectLeader }: Props) {
  const currentStepIndex = phaseSteps.indexOf('NEW_REQUEST');

  return (
    <section className="space-y-5 rounded-3xl border border-[#e5e4e7] bg-[#fbfaf7] p-5 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.08),0_4px_6px_-2px_rgba(0,0,0,0.04)]">
      <div className="flex flex-col gap-5 rounded-3xl bg-white p-5 shadow-sm lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">
            <span>#{project.code}</span>
            <span>•</span>
            <span>{project.client}</span>
            <span>•</span>
            <span>{project.lead}</span>
            <span>•</span>
            <span>{project.complexity ? 'Complex' : 'Standard'}</span>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[1.54px] text-[#3B4A57]">Phase 1</p>
            <h2 className="mt-1 text-3xl font-semibold text-[#1f2933]">{project.name}</h2>
            <p className="mt-2 max-w-3xl text-sm text-[#3B4A57]">
              This project exists as a first-phase request. Review the submitted details below, then request movement to proposal when the team is ready.
            </p>
          </div>
        </div>

        {isProjectLeader && onRequestProposal ? (
          <button
            type="button"
            onClick={onRequestProposal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1D6A8B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#15586f]"
          >
            Request proposal <ArrowRight size={15} />
          </button>
        ) : null}
      </div>

      <div className="grid gap-3 rounded-2xl bg-white p-4 md:grid-cols-4">
        {phaseSteps.map((step, index) => (
          <div
            key={step}
            className={`flex items-center gap-3 rounded-xl px-3 py-2 ${index === currentStepIndex ? 'bg-[#eef4f8]' : 'bg-[#f4f3ec]'}`}
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${index === currentStepIndex ? 'bg-[#1D6A8B] text-white' : 'bg-white text-[#8390a3]'}`}
            >
              {index + 1}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">{phaseLabels[step]}</p>
              <p className="text-sm font-semibold text-[#1f2933]">{index === currentStepIndex ? 'Active' : 'Locked'}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#e5e4e7] pb-3 text-sm font-semibold text-[#3B4A57]">
        {phaseSteps.map((step, index) => (
          <span
            key={step}
            className={`rounded-t-xl px-3 py-2 ${index === currentStepIndex ? 'border border-b-0 border-[#e5e4e7] bg-white text-[#1D6A8B]' : 'bg-transparent text-[#8390a3]'}`}
          >
            {phaseLabels[step]}
          </span>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Project Basics" action={<span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8390a3]"><Pencil size={13} /> Review</span>}>
          <div className="space-y-3">
            <FieldRow label="Code" value={`#${project.code}`} />
            <FieldRow label="Name" value={project.name} />
            <FieldRow label="Type" value={project.complexity ? 'Complex' : 'Standard'} />
            <FieldRow label="Country" value={project.country || 'Not set'} />
            <FieldRow label="Lead" value={project.lead} />
          </div>
        </SectionCard>

        <SectionCard title="Reference URLs" action={<span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8390a3]"><LinkIcon size={13} /> Add URL</span>}>
          <div className="space-y-3">
            <div className="rounded-xl border border-dashed border-[#d7e3ec] bg-[#fbfaf7] p-4 text-sm text-[#3B4A57]">
              No reference links have been added yet.
            </div>
            <div className="rounded-xl bg-[#f4f3ec] px-4 py-3 text-sm text-[#3B4A57]">
              Add permits, reports, or client references here before requesting proposal.
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Complexity Justification" action={<span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8390a3]"><Pencil size={13} /> Review</span>}>
          {project.complexity ? (
            <div className="space-y-3 text-sm text-[#3B4A57]">
              <div className="rounded-xl bg-[#f4f3ec] px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">Rating</p>
                <p className="mt-1 font-semibold text-[#1f2933]">{project.complexityRating ?? 'Not set'}</p>
              </div>
              <div className="rounded-xl bg-[#f4f3ec] px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">Justification</p>
                <p className="mt-1 leading-6">{project.description || 'Complexity notes are not available yet.'}</p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#f4f3ec] px-4 py-3 text-sm text-[#3B4A57]">
              This request is marked as standard. No complexity justification is required yet.
            </div>
          )}
        </SectionCard>

        <SectionCard title="Client" action={<span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8390a3]"><Users size={13} /> Client</span>}>
          <div className="space-y-3">
            <FieldRow label="Client" value={project.client} />
            <FieldRow label="Lead contact" value={project.lead} />
            <FieldRow label="Members" value={`${project.members.length} assigned`} />
            <FieldRow label="Location" value={project.country || 'Not set'} />
            <div className="rounded-xl bg-[#eef4f8] px-4 py-3 text-sm text-[#3B4A57]">
              <MapPin size={14} className="mr-2 inline-block text-[#1D6A8B]" />
              The project is in its intake phase and can be advanced once all submitted details are confirmed.
            </div>
          </div>
        </SectionCard>
      </div>
    </section>
  );
}