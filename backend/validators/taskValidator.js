const mongoose = require('mongoose');
const { TASK_STATUSES, TASK_PRIORITIES } = require('../models/Task');

const isValidDate = (value) => {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
};

const validateCreateTask = (req) => {
  const errors = [];
  const { title, description, project, priority, status, dueDate } = req.body || {};

  if (!title || typeof title !== 'string' || title.trim().length < 2) {
    errors.push({
      field: 'title',
      message: 'Task title is required and must be at least 2 characters long',
    });
  } else if (title.trim().length > 150) {
    errors.push({
      field: 'title',
      message: 'Task title cannot exceed 150 characters',
    });
  }

  if (description !== undefined && typeof description === 'string' && description.length > 2000) {
    errors.push({
      field: 'description',
      message: 'Description cannot exceed 2000 characters',
    });
  }

  if (!project || !mongoose.isValidObjectId(project)) {
    errors.push({
      field: 'project',
      message: 'A valid project ID is required',
    });
  }

  if (!isValidDate(dueDate)) {
    errors.push({
      field: 'dueDate',
      message: 'A valid due date is required',
    });
  }

  if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
    errors.push({
      field: 'priority',
      message: `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`,
    });
  }

  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${TASK_STATUSES.join(', ')}`,
    });
  }

  return errors;
};

const validateUpdateTask = (req) => {
  const errors = [];
  const { title, description, project, priority, status, dueDate } = req.body || {};

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length < 2) {
      errors.push({
        field: 'title',
        message: 'Task title must be at least 2 characters long',
      });
    } else if (title.trim().length > 150) {
      errors.push({
        field: 'title',
        message: 'Task title cannot exceed 150 characters',
      });
    }
  }

  if (description !== undefined && typeof description === 'string' && description.length > 2000) {
    errors.push({
      field: 'description',
      message: 'Description cannot exceed 2000 characters',
    });
  }

  if (project !== undefined && !mongoose.isValidObjectId(project)) {
    errors.push({
      field: 'project',
      message: 'Project ID must be a valid ID',
    });
  }

  if (dueDate !== undefined && !isValidDate(dueDate)) {
    errors.push({
      field: 'dueDate',
      message: 'Due date must be a valid date',
    });
  }

  if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
    errors.push({
      field: 'priority',
      message: `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`,
    });
  }

  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${TASK_STATUSES.join(', ')}`,
    });
  }

  return errors;
};

const validateTaskStatus = (req) => {
  const errors = [];
  const { status } = req.body || {};

  if (!status || !TASK_STATUSES.includes(status)) {
    errors.push({
      field: 'status',
      message: `Status is required and must be one of: ${TASK_STATUSES.join(', ')}`,
    });
  }

  return errors;
};

module.exports = {
  validateCreateTask,
  validateUpdateTask,
  validateTaskStatus,
};
