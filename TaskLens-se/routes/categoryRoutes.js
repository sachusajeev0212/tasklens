const express = require('express');
const mongoose = require('mongoose');
const Category = require('../models/Category');
const { requireAuth, requireManager } = require('../middleware/auth');
const { toPublicRecord } = require('../utils/serializers');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ _id: 1 }).lean();
    return res.json(categories.map(toPublicRecord));
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, requireManager, async (req, res, next) => {
  try {
    const { id, _id, ...fields } = req.body;
    if (!fields.name || !String(fields.name).trim()) {
      return res.status(400).json({ error: 'Category name is required' });
    }
    fields.name = String(fields.name).trim();
    const created = await Category.create(fields);
    return res.status(201).json(toPublicRecord(created));
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', requireAuth, requireManager, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Category not found' });
    }
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Category not found' });
    }
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
