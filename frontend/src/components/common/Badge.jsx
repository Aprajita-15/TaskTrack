const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  'In Progress': 'bg-blue-50 text-blue-700 ring-blue-600/20',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Planning: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  Active: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  'On Hold': 'bg-slate-100 text-slate-700 ring-slate-500/20',
};

const PRIORITY_STYLES = {
  Low: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  Medium: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  High: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

export function StatusBadge({ status }) {
  const classes =
    STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-500/20';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset ${classes}`}
    >
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const classes =
    PRIORITY_STYLES[priority] || 'bg-slate-100 text-slate-700 ring-slate-500/20';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset ${classes}`}
    >
      {priority}
    </span>
  );
}
