import { Link } from 'react-router-dom';
import { Calendar, Edit2, Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { formatDate, isOverdue } from '../../services/formatters';

export default function TaskTable({
  tasks = [],
  onEdit,
  onDelete,
  onStatusChange,
  showProjectColumn = true,
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-5">Task</th>
              {showProjectColumn && <th className="py-3.5 px-4">Project</th>}
              <th className="py-3.5 px-4">Priority</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Due Date</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tasks.map((task) => {
              const overdue = isOverdue(task.dueDate, task.status);

              return (
                <tr
                  key={task._id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="py-3.5 px-5 max-w-xs">
                    <p className="font-semibold text-slate-900 truncate">
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {task.description}
                      </p>
                    )}
                  </td>

                  {showProjectColumn && (
                    <td className="py-3.5 px-4">
                      {task.project?._id ? (
                        <Link
                          to={`/projects/${task.project._id}`}
                          className="text-indigo-600 hover:text-indigo-700 font-medium text-xs bg-indigo-50 px-2.5 py-1 rounded-lg inline-block"
                        >
                          {task.project.title}
                        </Link>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </td>
                  )}

                  <td className="py-3.5 px-4">
                    <PriorityBadge priority={task.priority} />
                  </td>

                  <td className="py-3.5 px-4">
                    {onStatusChange ? (
                      <select
                        value={task.status}
                        onChange={(e) => onStatusChange(task._id, e.target.value)}
                        className="text-xs font-medium bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    ) : (
                      <StatusBadge status={task.status} />
                    )}
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        overdue ? 'text-rose-600' : 'text-slate-600'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(task.dueDate)}
                      {overdue && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-semibold">
                          Overdue
                        </span>
                      )}
                    </span>
                  </td>

                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(task)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        title="Edit task"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
