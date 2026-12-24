import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import logo from '../assets/logo.svg';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function AuthLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading TaskTrack..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8">
        <div className="inline-flex items-center gap-2.5">
          <img src={logo} alt="TaskTrack" className="w-10 h-10" />
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            TaskTrack
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Smart Project & Task Management System
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-sm border border-slate-200/80 rounded-2xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
