import { Calendar, Edit2, Folder, GripVertical, Trash2 } from 'lucide-react';
import { PriorityBadge } from '../common/Badge';
import { formatDate, isOverdue } from '../../services/formatters';

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  draggable = false,
  onDragStart,
}) {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      className={`bg-white rounded-xl border border-slate-200 p-4 shadow-2xs hover:shadow-sm transition-all ${
        draggable ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          {draggable && (
            <GripVertical className="w-4 h-4 text-slate-300 shrink-0" />
          )}
          <PriorityBadge priority={task.priority} />
        </div>
        <div className="flex items-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              title="Edit task"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Delete task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <h4 className="text-sm font-semibold text-slate-900 leading-snug">
        {task.title}
      </h4>

      {task.description && (
        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
          {task.description}
        </p>
      )}

      {task.project?.title && (
        <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium max-w-full">
          <Folder className="w-3 h-3 shrink-0" />
          <span className="truncate">{task.project.title}</span>
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 text-xs font-medium ${
            overdue ? 'text-rose-600' : 'text-slate-500'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          {formatDate(task.dueDate)}
          {overdue && ' (Overdue)'}
        </span>

        {onStatusChange && (
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
            aria-label="Change task status"
            className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        )}
      </div>
    </div>
  );
}
