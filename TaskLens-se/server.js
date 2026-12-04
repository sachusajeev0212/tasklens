require('dotenv').config();

const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');

const app = express();
const port = process.env.PORT || 5000;
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5174')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const recordSchema = new mongoose.Schema({}, {
  strict: false,
  versionKey: false
});

const Task = mongoose.model('Task', recordSchema, 'tasks');
const Category = mongoose.model('Category', recordSchema, 'categories');
const Notification = mongoose.model('Notification', recordSchema, 'notifications');

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin ${origin} is not allowed by CORS`));
  }
}));
app.use(express.json());

const toPublicRecord = (record) => {
  const value = record.toObject ? record.toObject() : record;
  const { _id, ...fields } = value;
  return { ...fields, id: String(_id) };
};

const createRecord = (Model) => async (req, res, next) => {
  try {
    const { id, _id, ...fields } = req.body;
    const record = await Model.create(fields);
    res.status(201).json(toPublicRecord(record));
  } catch (error) {
    next(error);
  }
};

const listRecords = (Model) => async (_req, res, next) => {
  try {
    const records = await Model.find().sort({ _id: -1 }).lean();
    res.json(records.map(toPublicRecord));
  } catch (error) {
    next(error);
  }
};

const updateRecord = (Model) => async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(404).json({ error: 'Record not found' });
      return;
    }

    const { id, _id, ...fields } = req.body;
    const record = await Model.findByIdAndUpdate(
      req.params.id,
      { $set: fields },
      { new: true, runValidators: true }
    );

    if (!record) {
      res.status(404).json({ error: 'Record not found' });
      return;
    }

    res.json(toPublicRecord(record));
  } catch (error) {
    next(error);
  }
};

const deleteRecord = (Model) => async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(404).json({ error: 'Record not found' });
      return;
    }

    const record = await Model.findByIdAndDelete(req.params.id);
    if (!record) {
      res.status(404).json({ error: 'Record not found' });
      return;
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

app.get('/', (_req, res) => {
  res.json({
    name: 'TaskLens API',
    status: mongoose.connection.readyState === 1 ? 'ok' : 'connecting'
  });
});

app.get('/tasks', listRecords(Task));
app.post('/tasks', createRecord(Task));
app.patch('/tasks/:id', updateRecord(Task));
app.delete('/tasks/:id', deleteRecord(Task));

app.get('/categories', listRecords(Category));
app.post('/categories', createRecord(Category));
app.delete('/categories/:id', deleteRecord(Category));

app.get('/notifications', listRecords(Notification));
app.post('/notifications', createRecord(Notification));
app.patch('/notifications/read-all', async (_req, res, next) => {
  try {
    await Notification.updateMany({}, { $set: { read: true } });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});
app.patch('/notifications/:id', updateRecord(Notification));
app.delete('/notifications', async (_req, res, next) => {
  try {
    await Notification.deleteMany({});
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
app.delete('/notifications/:id', deleteRecord(Notification));

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

const seedCategories = async () => {
  if (await Category.exists()) return;

  await Category.insertMany([
    { name: 'Frontend', color: '#3b82f6', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
    { name: 'Backend', color: '#10b981', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { name: 'Design', color: '#8b5cf6', badge: 'bg-purple-50 text-purple-700 border-purple-200' },
    { name: 'DevOps', color: '#f59e0b', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
    { name: 'QA Testing', color: '#ec4899', badge: 'bg-pink-50 text-pink-700 border-pink-200' }
  ]);
};

const start = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required. Set it in TaskLens-se/.env or the deployment environment.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  await seedCategories();
  app.listen(port, '0.0.0.0', () => {
    console.log(`TaskLens API listening on port ${port}`);
  });
};

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start TaskLens API:', error);
    process.exit(1);
  });
}

module.exports = app;
