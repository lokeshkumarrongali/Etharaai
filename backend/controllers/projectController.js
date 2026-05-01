const Project = require('../models/Project');
const { validationResult } = require('express-validator');

const createProject = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const { name, description } = req.body;
    
    if (!req.user || !req.user._id) {
      return res.status(401).json({ success: false, message: 'User not synced. Please log out and log back in.' });
    }
    
    const project = await Project.create({
      name,
      description,
      createdBy: req.user._id,
      admins: [req.user._id],
      members: [req.user._id] // creator is automatically a member
    });
    
    res.status(201).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

const addMember = async (req, res, next) => {
  try {
    const projectId = req.params.id;
    const { userId } = req.body; // ID of the user to add

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Check if user is admin of the project or global admin
    if (!project.admins.includes(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to add members' });
    }

    if (project.members.includes(userId)) {
      return res.status(400).json({ success: false, message: 'User already a member' });
    }

    project.members.push(userId);
    await project.save();

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const projectId = req.params.id;
    const { userId } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (!project.admins.includes(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to remove members' });
    }

    if (!project.members.includes(userId)) {
      return res.status(400).json({ success: false, message: 'User is not a member' });
    }

    // Don't let the last admin remove themselves if they are the only admin
    // Or just simple remove for now
    project.members = project.members.filter(m => m.toString() !== userId);
    project.admins = project.admins.filter(m => m.toString() !== userId);
    
    await project.save();

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

const getProjects = async (req, res, next) => {
  try {
    let projects;
    
    if (req.user.role === 'admin') {
      // Admin sees all projects or projects they created/are member of? 
      // Assuming admin can see projects they are members of for now, or maybe all projects.
      projects = await Project.find().populate('members', 'name email').populate('admins', 'name email').populate('createdBy', 'name email');
    } else {
      projects = await Project.find({ members: req.user._id }).populate('members', 'name email').populate('admins', 'name email').populate('createdBy', 'name email');
    }
    
    res.status(200).json({ success: true, count: projects.length, data: projects });
  } catch (error) {
    next(error);
  }
};

module.exports = { createProject, addMember, removeMember, getProjects };
