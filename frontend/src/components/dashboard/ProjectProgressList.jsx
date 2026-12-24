import { Link } from 'react-router-dom';
import { ArrowRight, FolderKanban } from 'lucide-react';
import { StatusBadge } from '../common/Badge';
import { formatDate } from '../../services/formatters';

export default function ProjectProgressList({ projects = [] }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Project Progress Overview
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Completion rate based on associated tasks
          </p>
        </div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          View all
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="py-10 text-center">
          <FolderKanban className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-500">No projects created yet.</p>
          <Link
            to="/projects?new=1"
            className="inline-block mt-3 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Create your first project
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <Link
              key={project._id}
              to={`/projects/${project._id}`}
              className="block p-3.5 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-slate-50/60 transition-colors"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {project.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    Due {formatDate(project.dueDate)} • {project.completedTasks}/
                    {project.totalTasks} tasks done
                  </p>
                </div>
                <StatusBadge status={project.status} />
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-700 w-9 text-right">
                  {project.progress}%
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
