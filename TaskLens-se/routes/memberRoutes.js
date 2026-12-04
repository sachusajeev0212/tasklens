const express = require('express');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Task = require('../models/Task');
const { requireAuth, requireManager } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (_req, res, next) => {
  try {
    const [users, tasks] = await Promise.all([
      User.find({ active: true }).sort({ role: -1, createdAt: 1 }),
      Task.find().lean()
    ]);

    const today = new Date().toISOString().slice(0, 10);

    const members = users.map((u) => {
      const publicUser = u.toPublic();
      const memberTasks = tasks.filter(
        (t) =>
          String(t.assigneeId || '') === publicUser.id ||
          String(t.assignee?.id || '') === publicUser.id ||
          (t.assignee?.email && t.assignee.email.toLowerCase() === publicUser.email.toLowerCase()) ||
          (t.assignee?.name && t.assignee.name.toLowerCase() === publicUser.name.toLowerCase())
      );

      const completed = memberTasks.filter((t) => t.status === 'Completed').length;
      const inProgress = memberTasks.filter((t) => t.status === 'In Progress').length;
      const pending = memberTasks.filter((t) => t.status === 'To Do' || t.status === 'In Review').length;
      const overdue = memberTasks.filter(
        (t) => t.status !== 'Completed' && t.dueDate && t.dueDate < today
      ).length;

      return {
        ...publicUser,
        stats: {
          total: memberTasks.length,
          completed,
          inProgress,
          pending,
          overdue,
          completionRate: memberTasks.length > 0 ? Math.round((completed / memberTasks.length) * 100) : 0
        }
      };
    });

    return res.json(members);
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, requireManager, async (req, res, next) => {
  try {
    const { name, email, password, role, department, designation } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'A team member with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(String(password || 'Employee@123'), 10);
    const member = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role: role === 'manager' ? 'manager' : 'employee',
      department: department ? String(department).trim() : 'Engineering',
      designation: designation ? String(designation).trim() : 'Team Member'
    });

    return res.status(201).json({
      ...member.toPublic(),
      stats: { total: 0, completed: 0, inProgress: 0, pending: 0, overdue: 0, completionRate: 0 }
    });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', requireAuth, requireManager, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    const { name, role, department, designation, active } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (role !== undefined) updates.role = role === 'manager' ? 'manager' : 'employee';
    if (department !== undefined) updates.department = String(department).trim();
    if (designation !== undefined) updates.designation = String(designation).trim();
    if (active !== undefined) updates.active = Boolean(active);

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    return res.json(updated.toPublic());
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', requireAuth, requireManager, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    if (String(req.params.id) === String(req.user.id)) {
      return res.status(400).json({ error: 'You cannot delete your own active manager account' });
    }

    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
