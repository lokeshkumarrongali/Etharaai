const express = require('express');
const router = express.Router();
const { createTask, updateTask, getTasks, getDashboardData } = require('../controllers/taskController');
const { verifyFirebaseToken } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const { check } = require('express-validator');

router.use(verifyFirebaseToken);

router.get('/dashboard', getDashboardData);

router.route('/')
  .get(getTasks)
  .post(
    [
      check('title', 'Title is required').notEmpty(),
      check('projectId', 'Project ID is required').notEmpty()
    ],
    createTask
  );

router.put('/:id', updateTask);

module.exports = router;
