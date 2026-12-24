const mongoose = require('mongoose');
const Task = require('../models/Task');
const Project = require('../models/Project');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const ensureTaskOwnership = (task, userId) => {
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }
  if (task.owner.toString() !== userId.toString()) {
    throw new ApiError(403, 'You do not have permission to access this task');
  }
};

const verifyUserProject = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Selected project not found');
  }
  if (project.owner.toString() !== userId.toString()) {
    throw new ApiError(403, 'You do not have permission to add tasks to this project');
  }
  return project;
};

// @desc    Get all tasks owned by current user with filtering & sorting
// @route   GET /api/tasks
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  const { project, projectId, status, priority, search, sortBy, order } = req.query;
  const query = { owner: req.user._id };

  const targetProject = project || projectId;
  if (targetProject && targetProject !== 'All') {
    if (!mongoose.isValidObjectId(targetProject)) {
      throw new ApiError(400, 'Invalid project ID filter');
    }
    query.project = targetProject;
  }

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

  const sortDirection = order === 'desc' ? -1 : 1;
  let sortOptions = { dueDate: 1, createdAt: -1 };

  if (sortBy === 'dueDate') {
    sortOptions = { dueDate: sortDirection, createdAt: -1 };
  } else if (sortBy === 'createdAt') {
    sortOptions = { createdAt: order === 'asc' ? 1 : -1 };
  }

  const tasks = await Task.find(query)
    .populate('project', 'title status priority')
    .sort(sortOptions)
    .lean();

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('project', 'title status priority')
    .lean();
  ensureTaskOwnership(task, req.user._id);

  res.status(200).json({
    success: true,
    data: task,
  });
});

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
  const { title, description, project, priority, status, dueDate } = req.body;

  await verifyUserProject(project, req.user._id);

  const task = await Task.create({
    title: title.trim(),
    description: description ? description.trim() : '',
    project,
    priority: priority || 'Medium',
    status: status || 'Pending',
    dueDate,
    owner: req.user._id,
  });

  const populatedTask = await Task.findById(task._id)
    .populate('project', 'title status priority')
    .lean();

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: populatedTask,
  });
});

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  ensureTaskOwnership(task, req.user._id);

  const { title, description, project, priority, status, dueDate } = req.body;

  if (project !== undefined && project.toString() !== task.project.toString()) {
    await verifyUserProject(project, req.user._id);
    task.project = project;
  }

  if (title !== undefined) task.title = title.trim();
  if (description !== undefined) task.description = description.trim();
  if (priority !== undefined) task.priority = priority;
  if (status !== undefined) task.status = status;
  if (dueDate !== undefined) task.dueDate = dueDate;

  await task.save();

  const populatedTask = await Task.findById(task._id)
    .populate('project', 'title status priority')
    .lean();

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: populatedTask,
  });
});

// @desc    Update task status only (e.g. Kanban drag-and-drop)
// @route   PATCH /api/tasks/:id/status
// @access  Private
const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  ensureTaskOwnership(task, req.user._id);

  task.status = req.body.status;
  await task.save();

  const populatedTask = await Task.findById(task._id)
    .populate('project', 'title status priority')
    .lean();

  res.status(200).json({
    success: true,
    message: 'Task status updated',
    data: populatedTask,
  });
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  ensureTaskOwnership(task, req.user._id);

  await task.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
  });
});

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
