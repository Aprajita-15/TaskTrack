import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, CheckSquare, Plus, Search } from 'lucide-react';
import { taskService } from '../services/taskService';
import { projectService } from '../services/projectService';
import { useToast } from '../hooks/useToast';
import { useDebounce } from '../hooks/useDebounce';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import TaskTable from '../components/tasks/TaskTable';
import TaskModal from '../components/tasks/TaskModal';

export default function TasksPage() {
  const { toast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('asc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const fetchProjects = useCallback(async () => {
    try {
      const res = await projectService.getAll();
      setProjects(res.data || []);
    } catch {
      // Handled when tasks load
    }
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await taskService.getAll({
        search: debouncedSearch || undefined,
        project: projectFilter !== 'All' ? projectFilter : undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
        priority: priorityFilter !== 'All' ? priorityFilter : undefined,
        sortBy: 'dueDate',
        order: sortOrder,
      });
      setTasks(res.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    projectFilter,
    statusFilter,
    priorityFilter,
    sortOrder,
    toast,
  ]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleOpenCreate = () => {
    if (projects.length === 0) {
      toast.warning('Please create a project before adding tasks.');
      return;
    }
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    setSubmitting(true);
    try {
      if (editingTask) {
        await taskService.update(editingTask._id, payload);
        toast.success('Task updated successfully.');
      } else {
        await taskService.create(payload);
        toast.success('Task created successfully.');
      }
      setModalOpen(false);
      setEditingTask(null);
      await fetchTasks();
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    try {
      await taskService.updateStatus(taskId, nextStatus);
      toast.success(`Task marked as ${nextStatus}.`);
      await fetchTasks();
    } catch (err) {
      toast.error(err.message || 'Failed to update task status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await taskService.remove(deleteTarget._id);
      toast.success('Task deleted.');
      setDeleteTarget(null);
      await fetchTasks();
    } catch (err) {
      toast.error(err.message || 'Failed to delete task.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Tasks</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Search, filter, prioritize, and track deadlines across all projects.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-2xs"
        >
          <Plus className="w-4 h-4" />
          New Task
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks by title or description..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-700">{tasks.length}</strong>{' '}
            {tasks.length === 1 ? 'task' : 'tasks'}
          </span>

          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
            }
            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-indigo-600 transition-colors"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            Due Date: {sortOrder === 'asc' ? 'Earliest First' : 'Latest First'}
          </button>
        </div>
      </div>

      {/* Tasks List */}
      {loading ? (
        <LoadingSpinner label="Loading tasks..." />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="Create a project first"
          description="Tasks belong to projects. Create your first project so you can start tracking tasks."
          actionLabel="Go to Projects"
          onAction={() => (window.location.href = '/projects?new=1')}
        />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          description={
            search ||
            projectFilter !== 'All' ||
            statusFilter !== 'All' ||
            priorityFilter !== 'All'
              ? 'No tasks match your current filters.'
              : 'Add your first task to start tracking progress.'
          }
          actionLabel={
            search ||
            projectFilter !== 'All' ||
            statusFilter !== 'All' ||
            priorityFilter !== 'All'
              ? undefined
              : 'Create Task'
          }
          onAction={handleOpenCreate}
        />
      ) : (
        <TaskTable
          tasks={tasks}
          onStatusChange={handleStatusChange}
          onEdit={(task) => {
            setEditingTask(task);
            setModalOpen(true);
          }}
          onDelete={setDeleteTarget}
        />
      )}

      {projects.length === 0 && (
        <p className="text-center text-xs text-slate-500">
          Need a project?{' '}
          <Link to="/projects?new=1" className="text-indigo-600 font-semibold">
            Create one now
          </Link>
        </p>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        projects={projects}
        initialTask={editingTask}
        submitting={submitting}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
