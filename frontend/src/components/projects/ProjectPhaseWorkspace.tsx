import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Pencil, Plus, Save } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import type { ProjectMember, Project } from '../../api/projects';
import {
  useCreateMilestone,
  useCreateMilestoneTask,
  useProjectMilestones,
  useMilestoneTasks,
  useUpdateMilestone,
  useUpdateMilestoneTask,
} from '../../hooks/useMilestones';
import type { Milestone } from '../../api/milestones';

type Props = {
  projectId: number;
  phase: Project['phase'];
  projectStatus: Project['status'];
  members: ProjectMember[];
};

const statusStyles: Record<Project['status'], string> = {
  ON_TRACK: 'bg-green-100 text-green-800',
  MONITOR: 'bg-yellow-100 text-yellow-800',
  AT_RISK: 'bg-orange-100 text-orange-800',
  DELAYED: 'bg-red-100 text-red-800',
};

const phaseTitles: Record<Project['phase'], { eyebrow: string; title: string; subtitle: string }> = {
  NEW_REQUEST: {
    eyebrow: 'Phase 1',
    title: 'Project intake',
    subtitle: 'This workspace becomes active once the project moves into proposal or execution.',
  },
  PROPOSAL: {
    eyebrow: 'Phase 2',
    title: 'Proposal planning',
    subtitle: 'Define the milestones that shape the proposal and align them with the project team.',
  },
  EXECUTION: {
    eyebrow: 'Phase 3',
    title: 'Execution tracking',
    subtitle: 'Manage milestone tasks, assign work to project members, and monitor progress.',
  },
  EVALUATION: {
    eyebrow: 'Phase 4',
    title: 'Evaluation wrap-up',
    subtitle: 'Execution is complete. Final logs and project closure can be reviewed here.',
  },
  DONE: {
    eyebrow: 'Complete',
    title: 'Project completed',
    subtitle: 'This project has been closed.',
  },
};

const emptyMilestoneForm = {
  title: '',
  description: '',
  dueDate: '',
};

const emptyTaskForm = {
  title: '',
  description: '',
  dueDate: '',
  assigneeId: '',
};

function formatDate(value?: string | null) {
  return value ? new Date(value).toLocaleDateString() : 'No due date';
}

function MilestoneTaskRow({
  projectId,
  milestone,
  task,
}: {
  projectId: number;
  milestone: Milestone;
  task: Milestone['tasks'][number];
}) {
  const updateTaskMutation = useUpdateMilestoneTask(projectId, milestone.id, task.id);

  const handleToggle = () => {
    updateTaskMutation.mutate({
      title: task.title,
      description: task.description ?? '',
      dueDate: task.dueDate ?? null,
      done: !task.done,
      assigneeId: task.assigneeId ?? null,
    });
  };

  return (
    <div className="rounded-xl border border-[#e5e4e7] bg-[#fefefe] p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggle}
              className={`inline-flex h-5 w-5 items-center justify-center rounded-full border ${task.done ? 'border-green-600 bg-green-600 text-white' : 'border-[#c7d2da] bg-white text-transparent'}`}
              aria-label={task.done ? 'Mark task incomplete' : 'Mark task complete'}
            >
              <CheckCircle2 size={13} />
            </button>
            <h4 className={`font-semibold ${task.done ? 'text-[#8390a3] line-through' : 'text-[#1f2933]'}`}>
              {task.title}
            </h4>
          </div>
          {task.description ? <p className="mt-1 text-sm text-[#3B4A57]">{task.description}</p> : null}
        </div>

        <div className="text-sm text-[#3B4A57] md:text-right">
          <p>{task.assigneeName ?? 'Unassigned'}</p>
          <p className="text-xs text-[#8390a3]">{formatDate(task.dueDate)}</p>
        </div>
      </div>
    </div>
  );
}

function MilestoneCard({
  milestone,
  projectId,
  members,
  phase,
  canEdit,
}: {
  milestone: Milestone;
  projectId: number;
  members: ProjectMember[];
  phase: Project['phase'];
  canEdit: boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [milestoneForm, setMilestoneForm] = useState({
    title: milestone.title,
    description: milestone.description ?? '',
    dueDate: milestone.dueDate ?? '',
  });
  const [taskForm, setTaskForm] = useState(emptyTaskForm);

  const { data: fetchedTasks } = useMilestoneTasks(projectId, milestone.id, phase === 'EXECUTION');
  const taskItems = phase === 'EXECUTION' && fetchedTasks ? fetchedTasks : milestone.tasks;

  const updateMilestoneMutation = useUpdateMilestone(projectId, milestone.id);
  const createTaskMutation = useCreateMilestoneTask(projectId, milestone.id);

  const taskCount = taskItems.length;
  const completedCount = taskItems.filter((task) => task.done).length;

  const handleMilestoneSave = () => {
    updateMilestoneMutation.mutate(
      {
        title: milestoneForm.title,
        description: milestoneForm.description,
        dueDate: milestoneForm.dueDate || null,
      },
      {
        onSuccess: () => setIsEditing(false),
      }
    );
  };

  const handleTaskCreate = () => {
    createTaskMutation.mutate(
      {
        title: taskForm.title,
        description: taskForm.description,
        dueDate: taskForm.dueDate || null,
        assigneeId: taskForm.assigneeId ? Number(taskForm.assigneeId) : null,
        done: false,
      },
      {
        onSuccess: () => {
          setTaskForm(emptyTaskForm);
          setShowTaskForm(false);
        },
      }
    );
  };

  return (
    <article className="rounded-2xl border border-[#e5e4e7] bg-white shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-2px_rgba(0,0,0,0.05)]">
      <button
        type="button"
        onClick={() => setTaskOpen((value) => !value)}
        className="flex w-full items-start justify-between gap-4 rounded-2xl px-5 py-4 text-left transition-colors hover:bg-[#f4f3ec]"
      >
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[1.54px] text-[#3B4A57]">
            Milestone
          </p>
          <h3 className="mt-1 text-xl font-semibold text-[#1f2933]">{milestone.title}</h3>
          {milestone.description ? (
            <p className="mt-1 text-sm text-[#3B4A57]">{milestone.description}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-[#eef4f8] px-3 py-1 text-xs font-bold text-[#1D6A8B]">
            {completedCount}/{taskCount} tasks
          </span>
          {taskOpen ? <ChevronUp size={18} className="text-[#8390a3]" /> : <ChevronDown size={18} className="text-[#8390a3]" />}
        </div>
      </button>

      <div className="grid gap-3 border-t border-[#e5e4e7] px-5 py-4 md:grid-cols-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">Due date</p>
          <p className="mt-1 text-sm font-medium text-[#1f2933]">{formatDate(milestone.dueDate)}</p>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">Created</p>
          <p className="mt-1 text-sm font-medium text-[#1f2933]">{new Date(milestone.createdAt).toLocaleDateString()}</p>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[1.54px] text-[#8390a3]">Tasks</p>
          <p className="mt-1 text-sm font-medium text-[#1f2933]">{taskCount} total</p>
        </div>
      </div>

      {canEdit && (
        <div className="flex flex-wrap gap-2 border-t border-[#e5e4e7] px-5 py-3">
          <button
            type="button"
            onClick={() => setIsEditing((value) => !value)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#d7e3ec] px-3 py-2 text-sm font-semibold text-[#1D6A8B] hover:bg-[#eef4f8]"
          >
            <Pencil size={15} /> Edit milestone
          </button>
          {phase === 'EXECUTION' && (
            <button
              type="button"
              onClick={() => setShowTaskForm((value) => !value)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#d7e3ec] px-3 py-2 text-sm font-semibold text-[#1D6A8B] hover:bg-[#eef4f8]"
            >
              <Plus size={15} /> Add task
            </button>
          )}
        </div>
      )}

      {isEditing && canEdit && (
        <div className="border-t border-[#e5e4e7] bg-[#f4f3ec] px-5 py-4">
          <div className="grid gap-3 md:grid-cols-3">
            <input
              value={milestoneForm.title}
              onChange={(event) => setMilestoneForm((value) => ({ ...value, title: event.target.value }))}
              className="rounded-xl border-2 border-[#e5e4e7] px-3 py-2 text-sm text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
              placeholder="Milestone title"
            />
            <input
              type="date"
              value={milestoneForm.dueDate}
              onChange={(event) => setMilestoneForm((value) => ({ ...value, dueDate: event.target.value }))}
              className="rounded-xl border-2 border-[#e5e4e7] px-3 py-2 text-sm text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
            />
            <button
              type="button"
              onClick={handleMilestoneSave}
              disabled={updateMilestoneMutation.isPending}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D6A8B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15586f] disabled:opacity-60"
            >
              <Save size={15} /> Save milestone
            </button>
          </div>
          <textarea
            value={milestoneForm.description}
            onChange={(event) => setMilestoneForm((value) => ({ ...value, description: event.target.value }))}
            className="mt-3 w-full rounded-xl border-2 border-[#e5e4e7] px-3 py-2 text-sm text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
            rows={3}
            placeholder="Milestone description"
          />
        </div>
      )}

      {taskOpen && (
        <div className="border-t border-[#e5e4e7] px-5 py-4">
          {phase === 'EXECUTION' && taskItems.length > 0 ? (
            <div className="space-y-3">
              {taskItems.map((task) => (
                <MilestoneTaskRow key={task.id} projectId={projectId} milestone={milestone} task={task} />
              ))}
            </div>
          ) : phase === 'EXECUTION' ? (
            <p className="text-sm text-[#8390a3]">No tasks yet. Add the first execution task from the form below.</p>
          ) : (
            <p className="text-sm text-[#8390a3]">Milestone task breakdown is shown during execution.</p>
          )}

          {phase === 'EXECUTION' && showTaskForm && canEdit && (
            <div className="mt-4 rounded-2xl border border-[#d7e3ec] bg-[#eef4f8] p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  value={taskForm.title}
                  onChange={(event) => setTaskForm((value) => ({ ...value, title: event.target.value }))}
                  className="rounded-xl border-2 border-[#e5e4e7] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
                  placeholder="Task title"
                />
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(event) => setTaskForm((value) => ({ ...value, dueDate: event.target.value }))}
                  className="rounded-xl border-2 border-[#e5e4e7] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
                />
              </div>
              <textarea
                value={taskForm.description}
                onChange={(event) => setTaskForm((value) => ({ ...value, description: event.target.value }))}
                className="mt-3 w-full rounded-xl border-2 border-[#e5e4e7] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
                rows={3}
                placeholder="Task description"
              />
              <div className="mt-3 flex flex-col gap-3 md:flex-row">
                <select
                  value={taskForm.assigneeId}
                  onChange={(event) => setTaskForm((value) => ({ ...value, assigneeId: event.target.value }))}
                  className="min-w-0 flex-1 rounded-xl border-2 border-[#e5e4e7] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
                >
                  <option value="">Assign to project member</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.role})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleTaskCreate}
                  disabled={createTaskMutation.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D6A8B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15586f] disabled:opacity-60"
                >
                  <Save size={15} /> Save task
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function ProjectPhaseWorkspace({ projectId, phase, projectStatus, members }: Props) {
  const { user } = useAuthStore();
  const canEdit = user?.role === 'PROJECT_LEADER' || user?.role === 'DEPARTMENT_LEADER';
  const { data: milestones = [], isLoading, error } = useProjectMilestones(projectId);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState(emptyMilestoneForm);
  const createMilestoneMutation = useCreateMilestone(projectId);

  const phaseMeta = phaseTitles[phase];
  const visibleMilestones = milestones;

  const handleCreateMilestone = () => {
    createMilestoneMutation.mutate(
      {
        title: form.title,
        description: form.description,
        dueDate: form.dueDate || null,
      },
      {
        onSuccess: () => {
          setForm(emptyMilestoneForm);
          setShowCreateForm(false);
        },
      }
    );
  };

  if (phase === 'NEW_REQUEST') {
    return null;
  }

  return (
    <section className="space-y-5 rounded-3xl border border-[#e5e4e7] bg-white p-6 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-2px_rgba(0,0,0,0.05)]">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[1.54px] text-[#3B4A57]">
            {phaseMeta.eyebrow}
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-[#1f2933]">{phaseMeta.title}</h2>
          <p className="mt-1 max-w-3xl text-sm text-[#3B4A57]">{phaseMeta.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles[projectStatus]}`}>
            Status: {projectStatus.replace('_', ' ')}
          </span>
          <span className="rounded-full bg-[#eef4f8] px-3 py-1 text-xs font-bold text-[#1D6A8B]">
            {members.length} members
          </span>
        </div>
      </div>

      {phase === 'PROPOSAL' && (
        <div className="rounded-2xl border border-[#d7e3ec] bg-[#f4f3ec] p-4">
          <p className="text-sm font-semibold text-[#1f2933]">Proposal planning focuses on milestone definition.</p>
          <p className="mt-1 text-sm text-[#3B4A57]">
            Use the milestone list below to structure the proposal package before the project advances to execution.
          </p>
        </div>
      )}

      {phase === 'EXECUTION' && (
        <div className="rounded-2xl border border-[#d7e3ec] bg-[#eef4f8] p-4">
          <p className="text-sm font-semibold text-[#1f2933]">Execution focuses on milestone tasks and assignees.</p>
          <p className="mt-1 text-sm text-[#3B4A57]">
            Use project members to assign delivery work and track progress milestone by milestone.
          </p>
        </div>
      )}

      {canEdit && (
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => setShowCreateForm((value) => !value)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1D6A8B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15586f]"
          >
            <Plus size={15} /> Add milestone
          </button>
        </div>
      )}

      {showCreateForm && canEdit && (
        <div className="rounded-2xl border border-[#d7e3ec] bg-[#f4f3ec] p-4">
          <div className="grid gap-3 md:grid-cols-2">
            <input
              value={form.title}
              onChange={(event) => setForm((value) => ({ ...value, title: event.target.value }))}
              className="rounded-xl border-2 border-[#e5e4e7] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
              placeholder="Milestone title"
            />
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) => setForm((value) => ({ ...value, dueDate: event.target.value }))}
              className="rounded-xl border-2 border-[#e5e4e7] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
            />
          </div>
          <textarea
            value={form.description}
            onChange={(event) => setForm((value) => ({ ...value, description: event.target.value }))}
            className="mt-3 w-full rounded-xl border-2 border-[#e5e4e7] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
            rows={3}
            placeholder="Milestone description"
          />
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={handleCreateMilestone}
              disabled={createMilestoneMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D6A8B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15586f] disabled:opacity-60"
            >
              <Save size={15} /> Save milestone
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="text-sm font-semibold text-[#3B4A57] hover:text-[#1f2933]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {isLoading && <p className="text-sm text-[#8390a3]">Loading milestones...</p>}
      {error && <p className="text-sm text-red-600">Could not load milestones for this project.</p>}

      {!isLoading && !error && visibleMilestones.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#d7e3ec] bg-[#fbfaf7] p-6 text-sm text-[#3B4A57]">
          No milestones yet. Add the first milestone to start planning this phase.
        </div>
      )}

      <div className="space-y-4">
        {visibleMilestones.map((milestone) => (
          <MilestoneCard
            key={milestone.id}
            milestone={milestone}
            projectId={projectId}
            members={members}
            phase={phase}
            canEdit={canEdit}
          />
        ))}
      </div>
    </section>
  );
}
