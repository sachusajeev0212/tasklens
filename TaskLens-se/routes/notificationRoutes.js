const express = require('express');
const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const { authOptional, requireAuth, requireManager } = require('../middleware/auth');
const { toPublicRecord } = require('../utils/serializers');

const router = express.Router();

router.get('/', authOptional, async (req, res, next) => {
  try {
    const filter = req.user && req.user.role === 'employee'
      ? { $or: [{ recipientId: null }, { recipientId: String(req.user.id) }] }
      : {};

    const notifications = await Notification.find(filter).sort({ createdAt: -1, _id: -1 }).lean();
    return res.json(notifications.map(toPublicRecord));
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { id, _id, ...fields } = req.body;
    const created = await Notification.create(fields);
    return res.status(201).json(toPublicRecord(created));
  } catch (error) {
    return next(error);
  }
});

router.patch('/read-all', requireAuth, async (req, res, next) => {
  try {
    const filter = req.user.role === 'employee'
      ? { $or: [{ recipientId: null }, { recipientId: String(req.user.id) }] }
      : {};
    await Notification.updateMany(filter, { $set: { read: true } });
    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    const existing = await Notification.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    if (
      req.user.role === 'employee' &&
      existing.recipientId &&
      String(existing.recipientId) !== String(req.user.id)
    ) {
      return res.status(403).json({ error: 'You cannot update this notification' });
    }
    const { id, _id, ...fields } = req.body;
    const updated = await Notification.findByIdAndUpdate(
      req.params.id,
      { $set: fields },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    return res.json(toPublicRecord(updated));
  } catch (error) {
    return next(error);
  }
});

router.delete('/', requireAuth, requireManager, async (_req, res, next) => {
  try {
    await Notification.deleteMany({});
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    const existing = await Notification.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    if (
      req.user.role === 'employee' &&
      existing.recipientId &&
      String(existing.recipientId) !== String(req.user.id)
    ) {
      return res.status(403).json({ error: 'You cannot delete this notification' });
    }
    const deleted = await Notification.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
