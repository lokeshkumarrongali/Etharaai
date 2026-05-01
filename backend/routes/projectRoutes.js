const express = require('express');
const router = express.Router();
const { createProject, addMember, removeMember, getProjects } = require('../controllers/projectController');
const { verifyFirebaseToken } = require('../middleware/authMiddleware');
const { check } = require('express-validator');

// Applying verifyFirebaseToken to all project routes
router.use(verifyFirebaseToken);

router.route('/')
  .get(getProjects)
  .post(
    [
      check('name', 'Name is required').notEmpty()
    ],
    createProject
  );

router.post('/:id/add-member', addMember);
router.post('/:id/remove-member', removeMember);

module.exports = router;
