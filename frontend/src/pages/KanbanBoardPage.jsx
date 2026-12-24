import { useCallback, useEffect, useState } from 'react';
import { Columns3, Plus } from 'lucide-react';
import { taskService } from '../services/taskService';
import { projectService } from '../services/projectService';
import { useToast } from '../hooks/useToast';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import TaskCard from '../components/tasks/TaskCard';
import TaskModal from '../components/tasks/TaskModal';

const COLUMNS = [
  {
    key: 'Pending',
    title: 'Pending',
    dot: 'bg-amber-500',
    headerBg: 'bg-amber-50/70 border-amber-200/60',
  },
  {
    key: 'In Progress',
    title: 'In Progress',
    dot: 'bg-blue-500',
    headerBg: 'bg-blue-50/70 border-blue-200/60',
  },
  {
    key: 'Completed',
    title: 'Completed',
    dot: 'bg-emerald-500',
    headerBg: 'bg-emerald-50/70 border-emerald-200/60',
  },
];

export default function KanbanBoardPage() {
  const { toast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectFilter, setProjectFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState('Pending');
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadBoard = useCallback(async () => {
    setLoading(true);
    try {
      const [tasksRes, projectsRes] = await Promise.all([
        taskService.getAll({
          project: projectFilter !== 'All' ? projectFilter : undefined,
          sortBy: 'dueDate',
          order: 'asc',
        }),
        projectService.getAll(),
      ]);
      setTasks(tasksRes.data || []);
      setProjects(projectsRes.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load Kanban board.');
    } finally {
      setLoading(false);
    }
  }, [projectFilter, toast]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const moveTaskToStatus = async (taskId, nextStatus) => {
    const existingTask = tasks.find((t) => t._id === taskId);
    if (!existingTask || existingTask.status === nextStatus) return;

    const previousStatus = existingTask.status;

    // Optimistic update for responsive drag-and-drop UX
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: nextStatus } : t))
    );

    try {
      await taskService.updateStatus(taskId, nextStatus);
      toast.success(`Moved "${existingTask.title}" to ${nextStatus}.`);
    } catch (err) {
      // Roll back on failure
      setTasks((prev) =>
        prev.map((t) =>
          t._id === taskId ? { ...t, status: previousStatus } : t
        )
      );
      toast.error(err.message || 'Failed to persist status change.');
    }
  };

  const handleDragStart = (e, taskId) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, columnKey) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== columnKey) {
      setDragOverColumn(columnKey);
    }
  };

  const handleDrop = async (e, columnKey) => {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setDragOverColumn(null);
    setDraggedTaskId(null);

    if (droppedId) {
      await moveTaskToStatus(droppedId, columnKey);
    }
  };

  const handleOpenCreateForColumn = (columnStatus) => {
    if (projects.length === 0) {
      toast.warning('Please create a project before adding tasks.');
      return;
    }
    setEditingTask(null);
    setDefaultStatus(columnStatus);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    setSubmitting(true);
    try {
      if (editingTask) {
        await taskService.update(editingTask._id, payload);
        toast.success('Task updated.');
      } else {
        await taskService.create(payload);
        toast.success('Task created.');
      }
      setModalOpen(false);
      setEditingTask(null);
      await loadBoard();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await taskService.remove(deleteTarget._id);
      toast.success('Task deleted.');
      setDeleteTarget(null);
      await loadBoard();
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
          <h2 className="text-xl font-bold text-slate-900">Kanban Board</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Drag and drop task cards between columns to update workflow status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => handleOpenCreateForColumn('Pending')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading Kanban board..." />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Columns3}
          title="No projects available"
          description="Create a project first, then organize its tasks visually on the Kanban board."
          actionLabel="Create Project"
          onAction={() => (window.location.href = '/projects?new=1')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {COLUMNS.map((column) => {
            const columnTasks = tasks.filter((t) => t.status === column.key);
            const isActiveDrop = dragOverColumn === column.key;

            return (
              <div
                key={column.key}
                onDragOver={(e) => handleDragOver(e, column.key)}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => handleDrop(e, column.key)}
                className={`rounded-2xl border bg-slate-100/70 p-3.5 min-h-[460px] flex flex-col transition-colors ${
                  isActiveDrop
                    ? 'border-indigo-400 bg-indigo-50/40 ring-2 ring-indigo-500/20'
                    : 'border-slate-200/80'
                }`}
              >
                <div
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border mb-3 ${column.headerBg}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${column.dot}`} />
                    <h3 className="text-sm font-semibold text-slate-900">
                      {column.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-white text-slate-700 text-xs font-semibold shadow-2xs">
                      {columnTasks.length}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenCreateForColumn(column.key)}
                    className="p-1 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white transition-colors"
                    title={`Add task to ${column.title}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 space-y-3">
                  {columnTasks.length === 0 ? (
                    <div className="h-32 rounded-xl border border-dashed border-slate-300/80 flex items-center justify-center text-xs text-slate-400 px-4 text-center">
                      Drop tasks here or click + to add
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task._id)}
                        onStatusChange={moveTaskToStatus}
                        onEdit={(item) => {
                          setEditingTask(item);
                          setModalOpen(true);
                        }}
                        onDelete={setDeleteTarget}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        projects={projects}
        defaultProjectId={projectFilter !== 'All' ? projectFilter : ''}
        defaultStatus={defaultStatus}
        initialTask={editingTask}
        submitting={submitting}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteTask}
        loading={deleting}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
