const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const { authOptional, requireAuth, requireManager } = require('../middleware/auth');
const { toPublicRecord } = require('../utils/serializers');

const router = express.Router();

const isTaskAssignedToUser = (task, user) => {
  if (!user) return false;
  return (
    String(task.assigneeId || '') === String(user.id) ||
    String(task.assignee?.id || '') === String(user.id) ||
    (task.assignee?.email && task.assignee.email.toLowerCase() === String(user.email).toLowerCase()) ||
    (task.assignee?.name && task.assignee.name.toLowerCase() === String(user.name).toLowerCase())
  );
};

router.get('/', authOptional, async (req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1, _id: -1 }).lean();

    if (req.user && req.user.role === 'employee') {
      const myTasks = tasks.filter((t) => isTaskAssignedToUser(t, req.user));
      return res.json(myTasks.map(toPublicRecord));
    }

    return res.json(tasks.map(toPublicRecord));
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, requireManager, async (req, res, next) => {
  try {
    const { id, _id, ...fields } = req.body;
    if (!fields.title || !String(fields.title).trim()) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    const assigneeObj =
      typeof fields.assignee === 'object' && fields.assignee !== null
        ? fields.assignee
        : { name: fields.assignee || 'Unassigned' };

    const record = await Task.create({
      ...fields,
      title: String(fields.title).trim(),
      assigneeId: fields.assigneeId || assigneeObj.id || null,
      assignee: assigneeObj,
      createdBy: fields.createdBy || {
        id: String(req.user.id),
        name: req.user.name
      }
    });

    return res.status(201).json(toPublicRecord(record));
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const existing = await Task.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const { id, _id, ...fields } = req.body;

    // Employees can update status, subtasks, resolvedAt, and comments on their own tasks
    if (req.user.role !== 'manager') {
      if (!isTaskAssignedToUser(existing, req.user)) {
        return res.status(403).json({ error: 'You can only update tasks assigned to you' });
      }

      const allowedUpdates = {};
      if (fields.status !== undefined) allowedUpdates.status = fields.status;
      if (fields.subtasks !== undefined) allowedUpdates.subtasks = fields.subtasks;
      if (fields.resolvedAt !== undefined) allowedUpdates.resolvedAt = fields.resolvedAt;
      if (fields.comments !== undefined) allowedUpdates.comments = fields.comments;

      const updated = await Task.findByIdAndUpdate(
        req.params.id,
        { $set: allowedUpdates },
        { new: true, runValidators: true }
      );
      return res.json(toPublicRecord(updated));
    }

    const updatePayload = { ...fields };
    if (fields.assignee && typeof fields.assignee === 'object' && fields.assignee.id) {
      updatePayload.assigneeId = fields.assignee.id;
    }

    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    );
    return res.json(toPublicRecord(updated));
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/comments', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const existing = await Task.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (req.user.role === 'employee' && !isTaskAssignedToUser(existing, req.user)) {
      return res.status(403).json({ error: 'You can only comment on tasks assigned to you' });
    }

    const text = String(req.body.text || '').trim();
    if (!text) {
      return res.status(400).json({ error: 'Comment text is required' });
    }

    const comment = {
      id: `c-${Date.now()}`,
      authorId: String(req.user.id),
      authorName: req.user.name,
      authorRole: req.user.role,
      text,
      createdAt: new Date()
    };

    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: comment } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(201).json(toPublicRecord(updated));
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', requireAuth, requireManager, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const deleted = await Task.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
