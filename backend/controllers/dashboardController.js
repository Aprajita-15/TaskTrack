const Project = require('../models/Project');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get dashboard statistics aggregated from MongoDB
// @route   GET /api/dashboard
// @access  Private
const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();

  const [projects, tasks] = await Promise.all([
    Project.find({ owner: userId }).sort({ updatedAt: -1 }).lean(),
    Task.find({ owner: userId })
      .populate('project', 'title')
      .sort({ updatedAt: -1 })
      .lean(),
  ]);

  const totalProjects = projects.length;
  const totalTasks = tasks.length;

  let pendingTasks = 0;
  let inProgressTasks = 0;
  let completedTasks = 0;
  let overdueTasks = 0;

  const priorityCounts = { Low: 0, Medium: 0, High: 0 };

  tasks.forEach((task) => {
    if (task.status === 'Pending') pendingTasks += 1;
    else if (task.status === 'In Progress') inProgressTasks += 1;
    else if (task.status === 'Completed') completedTasks += 1;

    if (task.priority && priorityCounts[task.priority] !== undefined) {
      priorityCounts[task.priority] += 1;
    }

    if (task.status !== 'Completed' && task.dueDate && new Date(task.dueDate) < now) {
      overdueTasks += 1;
    }
  });

  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Build project progress overview
  const tasksByProject = new Map();
  tasks.forEach((task) => {
    const projectId = task.project?._id?.toString() || task.project?.toString();
    if (!projectId) return;
    if (!tasksByProject.has(projectId)) {
      tasksByProject.set(projectId, { total: 0, completed: 0 });
    }
    const entry = tasksByProject.get(projectId);
    entry.total += 1;
    if (task.status === 'Completed') entry.completed += 1;
  });

  const projectProgress = projects.slice(0, 6).map((project) => {
    const counts = tasksByProject.get(project._id.toString()) || {
      total: 0,
      completed: 0,
    };
    const progress =
      counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;

    return {
      _id: project._id,
      title: project.title,
      status: project.status,
      priority: project.priority,
      dueDate: project.dueDate,
      totalTasks: counts.total,
      completedTasks: counts.completed,
      progress,
    };
  });

  // Recent activities across projects and tasks
  const projectActivities = projects.map((project) => {
    const isNew =
      Math.abs(new Date(project.updatedAt) - new Date(project.createdAt)) < 1000;
    return {
      id: `project-${project._id}`,
      entityType: 'project',
      entityId: project._id,
      title: project.title,
      action: isNew ? 'Created project' : 'Updated project',
      status: project.status,
      timestamp: project.updatedAt || project.createdAt,
    };
  });

  const taskActivities = tasks.map((task) => {
    const isNew =
      Math.abs(new Date(task.updatedAt) - new Date(task.createdAt)) < 1000;
    return {
      id: `task-${task._id}`,
      entityType: 'task',
      entityId: task._id,
      title: task.title,
      projectTitle: task.project?.title || 'Project',
      action:
        task.status === 'Completed' && !isNew
          ? 'Completed task'
          : isNew
          ? 'Created task'
          : 'Updated task',
      status: task.status,
      timestamp: task.updatedAt || task.createdAt,
    };
  });

  const recentActivities = [...projectActivities, ...taskActivities]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 8);

  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalProjects,
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
        overdueTasks,
        completionRate,
      },
      tasksByStatus: [
        { label: 'Pending', count: pendingTasks },
        { label: 'In Progress', count: inProgressTasks },
        { label: 'Completed', count: completedTasks },
      ],
      tasksByPriority: [
        { label: 'High', count: priorityCounts.High },
        { label: 'Medium', count: priorityCounts.Medium },
        { label: 'Low', count: priorityCounts.Low },
      ],
      projectProgress,
      recentActivities,
    },
  });
});

module.exports = { getDashboardStats };
