const Project = require('../models/Project');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const ensureProjectOwnership = (project, userId) => {
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  if (project.owner.toString() !== userId.toString()) {
    throw new ApiError(403, 'You do not have permission to access this project');
  }
};

// @desc    Get all projects owned by current user
// @route   GET /api/projects
// @access  Private
const getProjects = asyncHandler(async (req, res) => {
  const { search, status, priority } = req.query;
  const query = { owner: req.user._id };

  if (status && status !== 'All') {
    query.status = status;
  }

  if (priority && priority !== 'All') {
    query.priority = priority;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ title: regex }, { description: regex }];
  }

  const projects = await Project.find(query).sort({ createdAt: -1 }).lean();

  const projectIds = projects.map((p) => p._id);
  const taskStats = await Task.aggregate([
    {
      $match: {
        owner: req.user._id,
        project: { $in: projectIds },
      },
    },
    {
      $group: {
        _id: '$project',
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
        inProgressTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
        },
        pendingTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
        },
      },
    },
  ]);

  const statsMap = new Map(taskStats.map((s) => [s._id.toString(), s]));

  const enrichedProjects = projects.map((project) => {
    const stats = statsMap.get(project._id.toString()) || {
      totalTasks: 0,
      completedTasks: 0,
      inProgressTasks: 0,
      pendingTasks: 0,
    };
    const progress =
      stats.totalTasks > 0
        ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
        : 0;

    return {
      ...project,
      taskStats: {
        total: stats.totalTasks,
        completed: stats.completedTasks,
        inProgress: stats.inProgressTasks,
        pending: stats.pendingTasks,
        progress,
      },
    };
  });

  res.status(200).json({
    success: true,
    count: enrichedProjects.length,
    data: enrichedProjects,
  });
});

// @desc    Get single project by ID (with its tasks)
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).lean();
  ensureProjectOwnership(project, req.user._id);

  const tasks = await Task.find({
    project: project._id,
    owner: req.user._id,
  })
    .sort({ dueDate: 1 })
    .lean();

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'Completed').length;
  const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
  const pending = tasks.filter((t) => t.status === 'Pending').length;

  res.status(200).json({
    success: true,
    data: {
      ...project,
      taskStats: {
        total,
        completed,
        inProgress,
        pending,
        progress: total > 0 ? Math.round((completed / total) * 100) : 0,
      },
      tasks,
    },
  });
});

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = asyncHandler(async (req, res) => {
  const { title, description, startDate, dueDate, status, priority } = req.body;

  const project = await Project.create({
    title: title.trim(),
    description: description ? description.trim() : '',
    startDate,
    dueDate,
    status: status || 'Active',
    priority: priority || 'Medium',
    owner: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Project created successfully',
    data: project,
  });
});

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  ensureProjectOwnership(project, req.user._id);

  const { title, description, startDate, dueDate, status, priority } = req.body;

  const nextStart = startDate !== undefined ? new Date(startDate) : project.startDate;
  const nextDue = dueDate !== undefined ? new Date(dueDate) : project.dueDate;

  if (nextDue < nextStart) {
    throw new ApiError(400, 'Due date must be on or after the start date', [
      { field: 'dueDate', message: 'Due date must be on or after the start date' },
    ]);
  }

  if (title !== undefined) project.title = title.trim();
  if (description !== undefined) project.description = description.trim();
  if (startDate !== undefined) project.startDate = startDate;
  if (dueDate !== undefined) project.dueDate = dueDate;
  if (status !== undefined) project.status = status;
  if (priority !== undefined) project.priority = priority;

  const updatedProject = await project.save();

  res.status(200).json({
    success: true,
    message: 'Project updated successfully',
    data: updatedProject,
  });
});

// @desc    Delete a project and its tasks
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  ensureProjectOwnership(project, req.user._id);

  await Task.deleteMany({ project: project._id, owner: req.user._id });
  await project.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Project and associated tasks deleted successfully',
  });
});

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
