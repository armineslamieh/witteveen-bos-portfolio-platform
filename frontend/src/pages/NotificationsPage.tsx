import { useMemo, useState } from 'react';
import Header from '../components/dashboard/Header';
import { useProjects } from '../hooks/useProjects';
import { useAuthStore } from '../store/authStore';
import NotificationItem from '../components/notifications/NotificationItem';
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '../hooks/useNotifications';
import type { NotificationRange } from '../types/notifications';
import { notificationTypeGroups } from '../api/notifications';

const tabOptions = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'mentions', label: 'Mentions' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'phaseChanges', label: 'Phase Changes' },
] as const;

const dateRangeOptions: Array<{ value: NotificationRange | ''; label: string }> = [
  { value: '', label: 'All time' },
  { value: 'WEEK', label: 'This week' },
  { value: 'TWO_WEEKS', label: 'Two weeks' },
  { value: 'MONTH', label: 'This month' },
];

type TabKey = (typeof tabOptions)[number]['key'];

function groupByDate(createdAt: string) {
  const current = new Date(createdAt);
  const diffDays = Math.floor((Date.now() - current.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return 'This Week';
  return 'Earlier';
}

function getProjectMembership(project: { members: Array<{ id: number }>; leadUserId?: number }, userId: number) {
  return project.members.some((member) => member.id === userId) || project.leadUserId === userId;
}

export default function NotificationsPage() {
  const { user } = useAuthStore();
  const { data: projects = [] } = useProjects();
  const [selectedTab, setSelectedTab] = useState<TabKey>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [selectedRange, setSelectedRange] = useState<NotificationRange | ''>('');

  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const selectedProject = selectedProjectId ? Number(selectedProjectId) : null;
  const typeFilter = notificationTypeGroups[selectedTab as keyof typeof notificationTypeGroups];
  const typeParam = typeFilter ? typeFilter.join(',') : undefined;
  const unreadOnly = selectedTab === 'unread';

  const { data: notificationsPage, isLoading, error } = useNotifications({
    type: typeParam,
    projectId: selectedProject,
    range: selectedRange || null,
    unread: unreadOnly,
    page: 0,
    size: 200,
  });

  const notifications = notificationsPage?.content ?? [];

  const visibleProjects = useMemo(() => {
    if (!user) return [];
    return projects.filter((project) => getProjectMembership(project, user.id));
  }, [projects, user]);

  const groupedNotifications = useMemo(() => {
    return notifications.reduce<Record<string, typeof notifications>>((groups, notification) => {
      const key = groupByDate(notification.createdAt);
      groups[key] = groups[key] ?? [];
      groups[key].push(notification);
      return groups;
    }, {});
  }, [notifications]);

  const totalCount = notificationsPage?.totalElements ?? 0;
  const unreadCount = notifications.filter((item) => !item.read).length;
  const mentionsCount = notifications.filter((item) => notificationTypeGroups.mentions?.includes(item.type)).length;
  const tasksCount = notifications.filter((item) => notificationTypeGroups.tasks?.includes(item.type)).length;
  const phaseCount = notifications.filter((item) => notificationTypeGroups.phaseChanges?.includes(item.type)).length;

  const tabCount = (tab: TabKey) => {
    switch (tab) {
      case 'all':
        return totalCount;
      case 'unread':
        return unreadCount;
      case 'mentions':
        return mentionsCount;
      case 'tasks':
        return tasksCount;
      case 'phaseChanges':
        return phaseCount;
      default:
        return 0;
    }
  };

  const handleMarkAllRead = async () => {
    await markAllReadMutation.mutateAsync();
  };

  return (
    <div className="min-h-screen bg-[#f4f3ec]">
      <Header title="Notifications" />
      <main className="px-8 py-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <h1 className="text-3xl font-semibold text-[#1f2933]">Notifications</h1>
            <p className="mt-2 text-[#3B4A57]">
              Updates across your projects, tasks and mentions
            </p>
          </div>

          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2 rounded-full border border-[#d7d7d7] bg-white p-1 shadow-sm">
              {tabOptions.map((tab) => {
                const active = selectedTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setSelectedTab(tab.key)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${active ? 'bg-[#1D6A8B] text-white' : 'text-[#3B4A57] hover:bg-[#f4f3ec]'}`}
                  >
                    {tab.label} {tabCount(tab.key)}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={markAllReadMutation.isPending}
              className="self-start rounded-xl border border-[#1D6A8B] bg-white px-4 py-2 text-sm font-semibold text-[#1D6A8B] hover:bg-[#eef4f8] disabled:opacity-60"
            >
              Mark all as read
            </button>
          </div>

          <div className="mb-6 grid gap-4 rounded-3xl border border-[#e5e4e7] bg-white p-4 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-2px_rgba(0,0,0,0.05)] lg:grid-cols-3">
            <label className="flex flex-col gap-2 text-sm font-semibold text-[#1f2933]">
              Project
              <select
                value={selectedProjectId}
                onChange={(event) => setSelectedProjectId(event.target.value)}
                className="rounded-xl border-2 border-[#e5e4e7] px-3 py-2 font-normal text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
              >
                <option value="">All projects</option>
                {visibleProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold text-[#1f2933]">
              Date range
              <select
                value={selectedRange}
                onChange={(event) => setSelectedRange(event.target.value as NotificationRange | '')}
                className="rounded-xl border-2 border-[#e5e4e7] px-3 py-2 font-normal text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
              >
                {dateRangeOptions.map((option) => (
                  <option key={option.label} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-end">
              <div className="rounded-xl bg-[#f4f3ec] px-4 py-3 text-sm text-[#3B4A57]">
                {error ? 'Failed to load notifications.' : isLoading ? 'Loading notifications...' : `${notifications.length} notifications shown`}
              </div>
            </div>
          </div>

          {Object.keys(groupedNotifications).length === 0 && !isLoading ? (
            <div className="rounded-3xl border border-dashed border-[#d7e3ec] bg-white p-12 text-center text-[#3B4A57]">
              No notifications match the selected filters.
            </div>
          ) : (
            <div className="space-y-8">
              {['Today', 'Yesterday', 'This Week', 'Earlier'].map((section) => {
                const items = groupedNotifications[section];
                if (!items || items.length === 0) {
                  return null;
                }

                return (
                  <section key={section}>
                    <h2 className="mb-3 text-xs font-bold uppercase tracking-[1.54px] text-[#8390a3]">
                      {section}
                    </h2>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <NotificationItem
                          key={item.id}
                          item={item}
                          onMarkRead={(id) => markReadMutation.mutateAsync(id)}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
