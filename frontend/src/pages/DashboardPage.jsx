import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FolderKanban,
  ListTodo,
  Loader,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { useAuth } from '../hooks/useAuth';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatsChart from '../components/dashboard/StatsChart';
import ProjectProgressList from '../components/dashboard/ProjectProgressList';
import RecentActivities from '../components/dashboard/RecentActivities';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardService.getStats();
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return <LoadingSpinner label="Calculating workspace statistics..." />;
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
        <p className="text-sm font-medium text-slate-900">{error}</p>
        <button
          type="button"
          onClick={fetchDashboard}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  const summary = data?.summary || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Here is an overview of your projects, task velocity, and deadlines.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/kanban"
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Open Kanban
          </Link>
          <Link
            to="/projects?new=1"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-2xs"
          >
            <Plus className="w-4 h-4" />
            Create Project
          </Link>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Projects"
          value={summary.totalProjects ?? 0}
          icon={FolderKanban}
          accent="indigo"
        />
        <StatCard
          title="Total Tasks"
          value={summary.totalTasks ?? 0}
          icon={ListTodo}
          accent="violet"
        />
        <StatCard
          title="Pending"
          value={summary.pendingTasks ?? 0}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="In Progress"
          value={summary.inProgressTasks ?? 0}
          icon={Loader}
          accent="blue"
        />
        <StatCard
          title="Completed"
          value={summary.completedTasks ?? 0}
          subtitle={`${summary.completionRate ?? 0}% rate`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Overdue"
          value={summary.overdueTasks ?? 0}
          subtitle={
            summary.overdueTasks > 0 ? 'Needs attention' : 'All on track'
          }
          icon={AlertCircle}
          accent="rose"
        />
      </div>

      {/* Charts */}
      <StatsChart
        tasksByStatus={data?.tasksByStatus || []}
        tasksByPriority={data?.tasksByPriority || []}
        completionRate={summary.completionRate ?? 0}
        totalTasks={summary.totalTasks ?? 0}
      />

      {/* Project Progress & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProjectProgressList projects={data?.projectProgress || []} />
        <RecentActivities activities={data?.recentActivities || []} />
      </div>
    </div>
  );
}
