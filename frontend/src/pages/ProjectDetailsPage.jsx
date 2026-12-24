import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckSquare,
  Edit2,
  Plus,
  Trash2,
} from 'lucide-react';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { useToast } from '../hooks/useToast';
import { formatDate } from '../services/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { PriorityBadge, StatusBadge } from '../components/common/Badge';
import ProjectModal from '../components/projects/ProjectModal';
import TaskModal from '../components/tasks/TaskModal';
import TaskTable from '../components/tasks/TaskTable';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [savingTask, setSavingTask] = useState(false);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState(null);
  const [deletingTask, setDeletingTask] = useState(false);

  const fetchProjectDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await projectService.getById(id);
      setProject(res.data);
    } catch (err) {
      setError(err.message || 'Unable to load project details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProjectDetails();
  }, [fetchProjectDetails]);

  const handleUpdateProject = async (payload) => {
    setSavingProject(true);
    try {
      await projectService.update(id, payload);
      toast.success('Project updated.');
      setProjectModalOpen(false);
      await fetchProjectDetails();
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async () => {
    setDeletingProject(true);
    try {
      await projectService.remove(id);
      toast.success('Project deleted.');
      navigate('/projects', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Failed to delete project.');
    } finally {
      setDeletingProject(false);
    }
  };

  const handleSaveTask = async (payload) => {
    setSavingTask(true);
    try {
      if (editingTask) {
        await taskService.update(editingTask._id, payload);
        toast.success('Task updated.');
      } else {
        await taskService.create(payload);
        toast.success('Task added to project.');
      }
      setTaskModalOpen(false);
      setEditingTask(null);
      await fetchProjectDetails();
    } finally {
      setSavingTask(false);
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    try {
      await taskService.updateStatus(taskId, nextStatus);
      toast.success(`Task moved to ${nextStatus}.`);
      await fetchProjectDetails();
    } catch (err) {
      toast.error(err.message || 'Failed to update task status.');
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTaskTarget) return;
    setDeletingTask(true);
    try {
      await taskService.remove(deleteTaskTarget._id);
      toast.success('Task deleted.');
      setDeleteTaskTarget(null);
      await fetchProjectDetails();
    } catch (err) {
      toast.error(err.message || 'Failed to delete task.');
    } finally {
      setDeletingTask(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading project details..." />;
  }

  if (error || !project) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <p className="text-base font-semibold text-slate-900">
          {error || 'Project not found'}
        </p>
        <Link
          to="/projects"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
      </div>
    );
  }

  const stats = project.taskStats || {
    total: 0,
    completed: 0,
    inProgress: 0,
    pending: 0,
    progress: 0,
  };
  const tasks = project.tasks || [];

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
      </div>

      {/* Project Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={project.status} />
              <PriorityBadge priority={project.priority} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">{project.title}</h2>
            <p className="text-sm text-slate-600 max-w-3xl">
              {project.description || 'No description provided for this project.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setProjectModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Edit2 className="w-4 h-4" />
              Edit Project
            </button>
            <button
              type="button"
              onClick={() => setDeleteProjectOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-sm font-medium text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>
              <strong className="text-slate-800">Start:</strong>{' '}
              {formatDate(project.startDate)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>
              <strong className="text-slate-800">Due:</strong>{' '}
              {formatDate(project.dueDate)}
            </span>
          </div>
          <div className="text-sm text-slate-600">
            <strong className="text-slate-800">Tasks:</strong> {stats.completed} /{' '}
            {stats.total} completed
          </div>
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Completion</span>
              <span>{stats.progress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                style={{ width: `${stats.progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tasks Section */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Project Tasks</h3>
          <p className="text-sm text-slate-500">
            Manage deliverables assigned to this project.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setTaskModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks in this project yet"
          description="Break this project down into actionable tasks with priorities and deadlines."
          actionLabel="Add First Task"
          onAction={() => {
            setEditingTask(null);
            setTaskModalOpen(true);
          }}
        />
      ) : (
        <TaskTable
          tasks={tasks}
          showProjectColumn={false}
          onStatusChange={handleStatusChange}
          onEdit={(task) => {
            setEditingTask(task);
            setTaskModalOpen(true);
          }}
          onDelete={setDeleteTaskTarget}
        />
      )}

      <ProjectModal
        isOpen={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onSubmit={handleUpdateProject}
        initialProject={project}
        submitting={savingProject}
      />

      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        projects={[project]}
        defaultProjectId={project._id}
        initialTask={editingTask}
        submitting={savingTask}
      />

      <ConfirmDialog
        isOpen={deleteProjectOpen}
        onClose={() => setDeleteProjectOpen(false)}
        onConfirm={handleDeleteProject}
        loading={deletingProject}
        title="Delete Project"
        message={`Delete "${project.title}" and all ${tasks.length} associated task(s)?`}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTaskTarget)}
        onClose={() => setDeleteTaskTarget(null)}
        onConfirm={handleDeleteTask}
        loading={deletingTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTaskTarget?.title}"?`}
      />
    </div>
  );
}
