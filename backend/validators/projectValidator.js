const { PROJECT_STATUSES, PROJECT_PRIORITIES } = require('../models/Project');

const isValidDate = (value) => {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
};

const validateCreateProject = (req) => {
  const errors = [];
  const { title, description, startDate, dueDate, status, priority } = req.body || {};

  if (!title || typeof title !== 'string' || title.trim().length < 2) {
    errors.push({
      field: 'title',
      message: 'Project title is required and must be at least 2 characters long',
    });
  } else if (title.trim().length > 120) {
    errors.push({
      field: 'title',
      message: 'Project title cannot exceed 120 characters',
    });
  }

  if (description !== undefined && typeof description === 'string' && description.length > 2000) {
    errors.push({
      field: 'description',
      message: 'Description cannot exceed 2000 characters',
    });
  }

  if (!isValidDate(startDate)) {
    errors.push({
      field: 'startDate',
      message: 'A valid start date is required',
    });
  }

  if (!isValidDate(dueDate)) {
    errors.push({
      field: 'dueDate',
      message: 'A valid due date is required',
    });
  }

  if (isValidDate(startDate) && isValidDate(dueDate)) {
    if (new Date(dueDate) < new Date(startDate)) {
      errors.push({
        field: 'dueDate',
        message: 'Due date must be on or after the start date',
      });
    }
  }

  if (status !== undefined && !PROJECT_STATUSES.includes(status)) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${PROJECT_STATUSES.join(', ')}`,
    });
  }

  if (priority !== undefined && !PROJECT_PRIORITIES.includes(priority)) {
    errors.push({
      field: 'priority',
      message: `Priority must be one of: ${PROJECT_PRIORITIES.join(', ')}`,
    });
  }

  return errors;
};

const validateUpdateProject = (req) => {
  const errors = [];
  const { title, description, startDate, dueDate, status, priority } = req.body || {};

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length < 2) {
      errors.push({
        field: 'title',
        message: 'Project title must be at least 2 characters long',
      });
    } else if (title.trim().length > 120) {
      errors.push({
        field: 'title',
        message: 'Project title cannot exceed 120 characters',
      });
    }
  }

  if (description !== undefined && typeof description === 'string' && description.length > 2000) {
    errors.push({
      field: 'description',
      message: 'Description cannot exceed 2000 characters',
    });
  }

  if (startDate !== undefined && !isValidDate(startDate)) {
    errors.push({
      field: 'startDate',
      message: 'Start date must be a valid date',
    });
  }

  if (dueDate !== undefined && !isValidDate(dueDate)) {
    errors.push({
      field: 'dueDate',
      message: 'Due date must be a valid date',
    });
  }

  if (startDate !== undefined && dueDate !== undefined && isValidDate(startDate) && isValidDate(dueDate)) {
    if (new Date(dueDate) < new Date(startDate)) {
      errors.push({
        field: 'dueDate',
        message: 'Due date must be on or after the start date',
      });
    }
  }

  if (status !== undefined && !PROJECT_STATUSES.includes(status)) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${PROJECT_STATUSES.join(', ')}`,
    });
  }

  if (priority !== undefined && !PROJECT_PRIORITIES.includes(priority)) {
    errors.push({
      field: 'priority',
      message: `Priority must be one of: ${PROJECT_PRIORITIES.join(', ')}`,
    });
  }

  return errors;
};

module.exports = {
  validateCreateProject,
  validateUpdateProject,
};
