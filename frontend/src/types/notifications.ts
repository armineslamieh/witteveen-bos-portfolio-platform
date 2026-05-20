export type NotificationType =
  | 'MENTION'
  | 'TASK_ASSIGNED'
  | 'TASK_COMPLETED'
  | 'TASK_OVERDUE'
  | 'MILESTONE_APPROACHING'
  | 'PHASE_CHANGED'
  | 'LOG_ADDED'
  | 'RISK_ADDED'
  | 'MEMBER_ADDED'
  | 'MEMBER_REMOVED'
  | 'PROJECT_CLOSED';

export type NotificationRange = 'WEEK' | 'TWO_WEEKS' | 'MONTH';

export type NotificationApiItem = {
  id: number;
  type: NotificationType;
  message: string;
  projectId: number;
  projectName: string;
  actorName?: string | null;
  entityType?: string | null;
  entityId?: number | null;
  excerpt?: string | null;
  read: boolean;
  createdAt: string;
  dueDate?: string | null;
};

export type NotificationPageResponse = {
  content: NotificationApiItem[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};
