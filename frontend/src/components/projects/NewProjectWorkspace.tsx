import { useEffect, useState } from 'react';
import { ArrowRight, Link as LinkIcon, Pencil, Plus, Save } from 'lucide-react';
import Select from 'react-select';
import { COUNTRY_OPTIONS } from '../../constants/countries';
import { getFlagSrc } from '../../constants/flags';
import type { Project } from '../../api/projects';
import {
  useAddProjectDocument,
  useProjectDocuments,
  useUpdateProjectCreationDetails,
} from '../../hooks/useProjects';


type Props = {
  project: Project;
  onRequestProposal?: () => void;
  isProjectLeader?: boolean;
  onProjectUpdated?: (project: Project) => void;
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

export default function NewProjectWorkspace({ project, onRequestProposal, isProjectLeader, onProjectUpdated }: Props) {
  const [name, setName] = useState(project.name ?? '');
  const [shortName, setShortName] = useState(project.shortName ?? '');
  const [country, setCountry] = useState(project.country ?? '');
  const [clientName, setClientName] = useState(project.client ?? '');
  const [clientEmail, setClientEmail] = useState(project.clientEmail ?? '');
  const [clientPhone, setClientPhone] = useState(project.clientPhone ?? '');
  const [docLabel, setDocLabel] = useState('');
  const [docUrl, setDocUrl] = useState('');

  const { data: documents = [] } = useProjectDocuments(project.id);
  const updateDetailsMutation = useUpdateProjectCreationDetails(project.id);
  const addDocumentMutation = useAddProjectDocument(project.id);

  useEffect(() => {
    setName(project.name);
    setShortName(project.shortName ?? '');
    setCountry(project.country);
    setClientName(project.client ?? '');
    setClientEmail(project.clientEmail ?? '');
    setClientPhone(project.clientPhone ?? '');
  }, [project]);

  const canRequestProposal = Boolean(isProjectLeader && onRequestProposal);

  const handleSaveDetails = () => {
    updateDetailsMutation.mutate(
      {
        name,
        shortName,
        country,
        clientName,
        clientEmail,
        clientPhone,
      },
      {
        onSuccess: (updated) => {
          // update local UI with server-returned values
          setName(updated.name);
          setShortName(updated.shortName ?? '');
          setCountry(updated.country ?? '');
          setClientName(updated.client ?? '');
          setClientEmail(updated.clientEmail ?? '');
          setClientPhone(updated.clientPhone ?? '');
          onProjectUpdated?.(updated);
        },
      }
    );
  };

  const handleAddDocument = () => {
    if (!docUrl.trim()) return;

    // normalize URL to include protocol so links are clickable
    const normalized = docUrl.trim().startsWith('http') ? docUrl.trim() : `https://${docUrl.trim()}`;

    addDocumentMutation.mutate(
      {
        fileName: docLabel.trim() || 'Reference URL',
        url: normalized,
      },
      {
        onSuccess: () => {
          setDocLabel('');
          setDocUrl('');
        },
      }
    );
  };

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
            </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[1.54px] text-[#3B4A57]">Phase 1</p>
            <h2 className="mt-1 text-3xl font-semibold text-[#1f2933]">{project.name}</h2>
            <p className="mt-2 max-w-3xl text-sm text-[#3B4A57]">
              Edit the project basics, add reference URLs, and keep the client data current before requesting the proposal phase.
            </p>
          </div>
        </div>

        {canRequestProposal ? (
          <button
            type="button"
            onClick={onRequestProposal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1D6A8B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#15586f]"
          >
            Request proposal <ArrowRight size={15} />
          </button>
        ) : null}
      </div>

      {/* Phase badges and tabs removed as per UX simplification request */}

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard
          title="Project Basics"
          action={
            <button
              type="button"
              onClick={handleSaveDetails}
              disabled={updateDetailsMutation.isPending}
              className="inline-flex items-center gap-1 rounded-lg border border-[#d7e3ec] px-3 py-2 text-xs font-semibold text-[#1D6A8B] hover:bg-[#eef4f8] disabled:opacity-60"
            >
              <Save size={13} /> Save
            </button>
          }
        >
          <div className="space-y-3">
            <FieldRow label="Code" value={`#${project.code}`} />
            <label className="block">
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">Name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl border-2 border-[#e5e4e7] bg-[#f4f3ec] px-4 py-3 text-sm text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">Short name</span>
              <input
                value={shortName}
                onChange={(event) => setShortName(event.target.value)}
                className="w-full rounded-xl border-2 border-[#e5e4e7] bg-[#f4f3ec] px-4 py-3 text-sm text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
              />
            </label>
            {/* complexity removed from request workspace per UX decision */}
            <label className="block">
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">Country</span>
              <Select
                options={COUNTRY_OPTIONS}
                getOptionValue={(option: any) => option.value}
                value={COUNTRY_OPTIONS.find((option) => option.value === country) ?? null}
                onChange={(option: any) => setCountry(option ? option.value : '')}
                classNamePrefix="react-select"
                formatOptionLabel={(option: any, { context }: any) => {
                  const isValue = context === 'value';
                  return (
                    <div className={`flex items-center gap-2 ${isValue ? 'text-sm' : ''}`}>
                      {option.iso && getFlagSrc(option.iso) ? (
                        <img src={getFlagSrc(option.iso)} alt={option.label} className="h-4 w-6 object-cover" />
                      ) : null}
                      {option.emoji ? <span>{option.emoji}</span> : null}
                      <span className="text-sm">{option.label}</span>
                    </div>
                  );
                }}
                styles={{
                  control: (provided) => ({
                    ...provided,
                    borderRadius: 12,
                    borderColor: '#e5e4e7',
                    backgroundColor: '#f4f3ec',
                    padding: '2px',
                  }),
                  singleValue: (provided) => ({ ...provided, color: '#1f2933' }),
                  option: (provided, state) => ({
                    ...provided,
                    backgroundColor: state.isSelected ? '#f4f3ec' : provided.backgroundColor,
                    color: '#1f2933',
                  }),
                }}
                isSearchable
                components={{
                  DropdownIndicator: () => (
                    <div className="pr-2">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3B4A57" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 9l6 6 6-6"></path>
                      </svg>
                    </div>
                  ),
                }}
              />
            </label>
            <FieldRow label="Project leader" value={project.lead} />
          </div>
        </SectionCard>

        <SectionCard title="Reference URLs" action={<span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8390a3]"><LinkIcon size={13} /> Add URL</span>}>
          <div className="space-y-3">
            {documents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#d7e3ec] bg-[#fbfaf7] p-4 text-sm text-[#3B4A57]">
                No reference links have been added yet.
              </div>
            ) : (
              documents.map((document) => (
                <div key={document.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#f4f3ec] px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1f2933]">{document.fileName}</p>
                    <a href={document.url} target="_blank" rel="noreferrer" className="block truncate text-xs text-[#1D6A8B] hover:underline">
                      {document.url}
                    </a>
                  </div>
                </div>
              ))
            )}

            <div className="rounded-xl border border-[#d7e3ec] bg-[#eef4f8] p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  value={docLabel}
                  onChange={(event) => setDocLabel(event.target.value)}
                  className="rounded-xl border-2 border-[#e5e4e7] bg-white px-4 py-3 text-sm text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
                  placeholder="Link label"
                />
                <input
                  value={docUrl}
                  onChange={(event) => setDocUrl(event.target.value)}
                  className="rounded-xl border-2 border-[#e5e4e7] bg-white px-4 py-3 text-sm text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
                  placeholder="https://..."
                />
              </div>
              <div className="mt-3 flex items-center justify-end">
                <button
                  type="button"
                  onClick={handleAddDocument}
                  disabled={addDocumentMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1D6A8B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15586f] disabled:opacity-60"
                >
                  <Plus size={15} /> Add
                </button>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Complexity justification removed from New Request workspace */}

        <SectionCard
          title="Client"
          action={
            <button
              type="button"
              onClick={handleSaveDetails}
              disabled={updateDetailsMutation.isPending}
              className="inline-flex items-center gap-1 rounded-lg border border-[#d7e3ec] px-3 py-2 text-xs font-semibold text-[#1D6A8B] hover:bg-[#eef4f8] disabled:opacity-60"
            >
              <Pencil size={13} /> Save client
            </button>
          }
        >
          <div className="space-y-3">
            <label className="block">
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">Name</span>
              <input
                value={clientName}
                onChange={(event) => setClientName(event.target.value)}
                className="w-full rounded-xl border-2 border-[#e5e4e7] bg-[#f4f3ec] px-4 py-3 text-sm text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">Email</span>
              <input
                value={clientEmail}
                onChange={(event) => setClientEmail(event.target.value)}
                className="w-full rounded-xl border-2 border-[#e5e4e7] bg-[#f4f3ec] px-4 py-3 text-sm text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">Phone</span>
              <input
                value={clientPhone}
                onChange={(event) => setClientPhone(event.target.value)}
                className="w-full rounded-xl border-2 border-[#e5e4e7] bg-[#f4f3ec] px-4 py-3 text-sm text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
              />
            </label>
          </div>
        </SectionCard>
      </div>

      <div className="rounded-2xl bg-white px-5 py-4">
        <p className="text-sm text-[#3B4A57]">
          Save the request details before sending the project to proposal review.
        </p>
      </div>
    </section>
  );
}
