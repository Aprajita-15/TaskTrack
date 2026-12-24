import { Activity, CheckCircle2, FolderPlus, PenLine } from 'lucide-react';
import { formatRelativeTime } from '../../services/formatters';
import { StatusBadge } from '../common/Badge';

export default function RecentActivities({ activities = [] }) {
  const getIcon = (item) => {
    if (item.status === 'Completed') return CheckCircle2;
    if (item.entityType === 'project') return FolderPlus;
    return PenLine;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
      <div className="mb-5">
        <h3 className="text-base font-semibold text-slate-900">
          Recent Activities
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Latest updates across your projects and tasks
        </p>
      </div>

      {activities.length === 0 ? (
        <div className="py-10 text-center">
          <Activity className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-500">No recent activity yet.</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {activities.map((item) => {
            const Icon = getIcon(item);

            return (
              <div
                key={item.id}
                className="flex items-start gap-3 pb-3.5 border-b border-slate-100 last:border-0 last:pb-0"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {item.title}
                    </p>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-xs text-slate-500">
                      {item.action}
                      {item.projectTitle ? ` in ${item.projectTitle}` : ''}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
