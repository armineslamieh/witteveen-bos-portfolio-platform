import { ArrowRight, CheckSquare2, Clock3, MessageSquareText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { NotificationApiItem } from '../../types/notifications';
import type { MouseEvent } from 'react';

const iconByType = (type: NotificationApiItem['type']) => {
  if (type === 'MENTION' || type === 'LOG_ADDED') {
    return <MessageSquareText size={18} />;
  }
  if (type === 'TASK_ASSIGNED' || type === 'TASK_COMPLETED') {
    return <CheckSquare2 size={18} />;
  }
  if (type === 'TASK_OVERDUE' || type === 'MILESTONE_APPROACHING') {
    return <Clock3 size={18} />;
  }
  return <ArrowRight size={18} />;
};

const typeTone = (type: NotificationApiItem['type']) => {
  if (type === 'MENTION' || type === 'LOG_ADDED') return 'bg-violet-100 text-violet-700';
  if (type === 'TASK_ASSIGNED' || type === 'TASK_COMPLETED') return 'bg-emerald-100 text-emerald-700';
  if (type === 'TASK_OVERDUE' || type === 'MILESTONE_APPROACHING') return 'bg-amber-100 text-amber-700';
  return 'bg-sky-100 text-sky-700';
};

type Props = {
  item: NotificationApiItem;
  onMarkRead: (id: number) => Promise<void>;
};

export default function NotificationItem({ item, onMarkRead }: Props) {
  const navigate = useNavigate();

  const handleOpen = async () => {
    if (!item.read) {
      await onMarkRead(item.id);
    }
    navigate(`/projects/${item.projectId}?entityType=${item.entityType ?? ''}&entityId=${item.entityId ?? ''}`);
  };

  const handleProjectClick = async (event: MouseEvent) => {
    event.stopPropagation();
    await handleOpen();
  };

  return (
    <button
      type="button"
      onClick={handleOpen}
      className={`w-full rounded-2xl border border-[#e5e4e7] bg-white px-4 py-4 text-left shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-2px_rgba(0,0,0,0.05)] transition hover:-translate-y-0.5 hover:shadow-lg ${item.read ? 'opacity-85' : ''}`}
    >
      <div className="flex items-start gap-4">
        <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${typeTone(item.type)}`}>
          {iconByType(item.type)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1f2933]">
                {item.message}
              </p>
              <p className="mt-1 text-xs text-[#8390a3]">
                {new Date(item.createdAt).toLocaleString()} ·{' '}
                <span
                  role="button"
                  tabIndex={0}
                  className="cursor-pointer font-semibold text-[#1D6A8B] hover:underline"
                  onClick={handleProjectClick}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      void handleOpen();
                    }
                  }}
                >
                  {item.projectName}
                </span>
                {item.dueDate ? ` · Due ${item.dueDate}` : ''}
              </p>
            </div>

            {!item.read && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#1D6A8B]" />}
          </div>

          {item.excerpt && (
            <div className="mt-3 rounded-xl bg-[#f4f3ec] px-4 py-3 text-sm text-[#3B4A57]">
              “{item.excerpt}”
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
