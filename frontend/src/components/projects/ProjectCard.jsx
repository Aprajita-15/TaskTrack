import { Link } from 'react-router-dom';
import { Calendar, Edit2, Trash2, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { formatDate } from '../../services/formatters';

export default function ProjectCard({ project, onEdit, onDelete }) {
  const stats = project.taskStats || { total: 0, completed: 0, progress: 0 };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusBadge status={project.status} />
            <PriorityBadge priority={project.priority} />
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(project)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              title="Edit project"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Delete project"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <Link to={`/projects/${project._id}`} className="group block">
          <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors flex items-center gap-1">
            <span className="truncate">{project.title}</span>
            <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          </h3>
        </Link>

        <p className="text-sm text-slate-500 mt-1.5 line-clamp-2 min-h-[2.5rem]">
          {project.description || 'No project description provided.'}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-500 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500" />
              {stats.completed}/{stats.total} tasks completed
            </span>
            <span className="font-semibold text-slate-700">{stats.progress}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-500"
              style={{ width: `${stats.progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(project.startDate)} → {formatDate(project.dueDate)}
          </span>
          <Link
            to={`/projects/${project._id}`}
            className="font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
