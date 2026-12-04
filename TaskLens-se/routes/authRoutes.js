const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role, department, designation } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const safeRole = role === 'manager' ? 'manager' : 'employee';

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role: safeRole,
      department: department ? String(department).trim() : safeRole === 'manager' ? 'Management' : 'Engineering',
      designation: designation ? String(designation).trim() : safeRole === 'manager' ? 'Team Manager' : 'Team Member'
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: user.toPublic()
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user || !user.active) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: user.toPublic()
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.active) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user: user.toPublic() });
  } catch (error) {
    return next(error);
  }
});

router.get('/demo-accounts', async (_req, res, next) => {
  try {
    const users = await User.find({ active: true }).sort({ role: -1, name: 1 });
    return res.json(users.map((u) => u.toPublic()));
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
