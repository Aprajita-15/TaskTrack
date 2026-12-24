const express = require('express');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateRequest,
  validateObjectId,
} = require('../middleware/validateMiddleware');
const {
  validateCreateTask,
  validateUpdateTask,
  validateTaskStatus,
} = require('../validators/taskValidator');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getTasks)
  .post(validateRequest(validateCreateTask), createTask);

router
  .route('/:id')
  .get(validateObjectId('id'), getTaskById)
  .put(validateObjectId('id'), validateRequest(validateUpdateTask), updateTask)
  .delete(validateObjectId('id'), deleteTask);

router.patch(
  '/:id/status',
  validateObjectId('id'),
  validateRequest(validateTaskStatus),
  updateTaskStatus
);

module.exports = router;
