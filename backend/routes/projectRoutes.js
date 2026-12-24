const express = require('express');
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateRequest,
  validateObjectId,
} = require('../middleware/validateMiddleware');
const {
  validateCreateProject,
  validateUpdateProject,
} = require('../validators/projectValidator');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getProjects)
  .post(validateRequest(validateCreateProject), createProject);

router
  .route('/:id')
  .get(validateObjectId('id'), getProjectById)
  .put(validateObjectId('id'), validateRequest(validateUpdateProject), updateProject)
  .delete(validateObjectId('id'), deleteProject);

module.exports = router;
