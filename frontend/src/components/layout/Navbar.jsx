import { Menu, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/projects': 'Projects',
  '/tasks': 'Tasks',
  '/kanban': 'Kanban Board',
  '/profile': 'Profile Settings',
};

export default function Navbar({ onMenuClick }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const pageTitle =
    ROUTE_TITLES[pathname] ||
    (pathname.startsWith('/projects/') ? 'Project Details' : 'TaskTrack');

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold text-slate-900">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/projects?new=1"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-2xs"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Link>

        <Link
          to="/profile"
          className="flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-full hover:bg-slate-100 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center">
            {initials}
          </div>
          <span className="hidden md:block text-sm font-medium text-slate-700">
            {user?.name}
          </span>
        </Link>
      </div>
    </header>
  );
}
