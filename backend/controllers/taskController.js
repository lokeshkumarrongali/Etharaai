const Task = require('../models/Task');
const { validationResult } = require('express-validator');

const createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const { title, description, projectId, assignedTo, dueDate, priority } = req.body;

    if (!req.user || !req.user._id) {
      return res.status(401).json({ success: false, message: 'User not synced. Please log out and log back in.' });
    }

    const Project = require('../models/Project');
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (!project.members.includes(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to create tasks in this project' });
    }

    const task = await Task.create({
      title,
      description,
      projectId,
      assignedTo,
      dueDate,
      priority,
      createdBy: req.user._id
    });

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const { status, title, description, dueDate, assignedTo } = req.body;

    let task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // RBAC: Check if user is global admin, project admin, or assigned user
    const isAssigned = task.assignedTo && task.assignedTo.some(id => id.toString() === req.user._id.toString());
    if (req.user.role !== 'admin' && !isAssigned) {
      const Project = require('../models/Project');
      const project = await Project.findById(task.projectId);
      
      if (!project || !project.admins.includes(req.user._id)) {
        return res.status(403).json({ success: false, message: 'Not authorized to update this task' });
      }
    }

    task = await Task.findByIdAndUpdate(taskId, req.body, { new: true, runValidators: true });

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const { projectId } = req.query;
    
    let query = {};
    if (projectId) {
      query.projectId = projectId;
    }
    
    if (req.user.role === 'member') {
       query.assignedTo = req.user._id;
    }

    const tasks = await Task.find(query).populate('assignedTo', 'name email').populate('projectId', 'name');
    
    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    next(error);
  }
};

// Dashboard APIs
const getDashboardData = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { profile } = req.query;

    let query = { assignedTo: userId };

    if (profile === 'admin') {
      const Project = require('../models/Project');
      const adminProjects = await Project.find({ admins: userId });
      const projectIds = adminProjects.map(p => p._id);
      
      // If admin, get all tasks in projects they admin
      query = { projectId: { $in: projectIds } };
    }

    // 1. Get tasks based on query
    const tasks = await Task.find(query);

    // 2. Overdue tasks
    const overdueTasks = await Task.find({
      ...query,
      dueDate: { $lt: new Date() },
      status: { $ne: 'done' }
    });

    // 3. Group by status
    const statusCounts = await Task.aggregate([
      { $match: query },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    // 4. Tasks per user (only meaningful for admin view or general)
    const tasksPerUserRaw = await Task.aggregate([
      { $match: query },
      { $unwind: { path: "$assignedTo", preserveNullAndEmptyArrays: true } },
      { $group: { _id: "$assignedTo", count: { $sum: 1 } } }
    ]);

    const User = require('../models/User');
    const tasksPerUser = await Promise.all(tasksPerUserRaw.map(async (tpu) => {
       if (!tpu._id) return { name: 'Unassigned', count: tpu.count };
       const u = await User.findById(tpu._id);
       return { name: u ? u.name || u.email.split('@')[0] : 'Unknown', count: tpu.count };
    }));

    res.status(200).json({
      success: true,
      data: {
        totalTasks: tasks.length,
        overdueCount: overdueTasks.length,
        statusCounts,
        tasksPerUser
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { createTask, updateTask, getTasks, getDashboardData };
