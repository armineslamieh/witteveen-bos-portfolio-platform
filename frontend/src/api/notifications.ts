import { client } from './client';
import type { NotificationPageResponse, NotificationRange, NotificationType } from '../types/notifications';

export const getNotifications = async (params: {
  type?: string;
  projectId?: number | null;
  range?: NotificationRange | null;
  unread?: boolean;
  page?: number;
  size?: number;
}): Promise<NotificationPageResponse> => {
  const response = await client.get('/api/notifications', {
    params: {
      type: params.type || undefined,
      projectId: params.projectId ?? undefined,
      range: params.range || undefined,
      unread: params.unread ?? undefined,
      page: params.page ?? 0,
      size: params.size ?? 30,
    },
  });

  return response.data;
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  const response = await client.get('/api/notifications/unread-count');
  return response.data.count ?? 0;
};

export const markNotificationRead = async (id: number): Promise<void> => {
  await client.patch(`/api/notifications/${id}/read`);
};

export const markAllNotificationsRead = async (): Promise<void> => {
  await client.patch('/api/notifications/read-all');
};

export const notificationTypeGroups: Record<'all' | 'mentions' | 'tasks' | 'phaseChanges', NotificationType[] | null> = {
  all: null,
  mentions: ['MENTION', 'LOG_ADDED'],
  tasks: ['TASK_ASSIGNED', 'TASK_COMPLETED', 'TASK_OVERDUE', 'MILESTONE_APPROACHING'],
  phaseChanges: ['PHASE_CHANGED', 'PROJECT_CLOSED'],
};
