require('dotenv').config();

const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');

const authRoutes = require('./routes/authRoutes');
const memberRoutes = require('./routes/memberRoutes');
const taskRoutes = require('./routes/taskRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const { seedInitialData } = require('./utils/seed');

const app = express();
const port = process.env.PORT || 5000;
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5174,http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

let dbStatus = 'connecting';
let dbError = null;

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} is not allowed by CORS`));
    }
  })
);
app.use(express.json());

app.get('/', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.json({
    name: 'TeamTask (TaskLens) MERN API',
    status: connected ? 'ok' : dbStatus,
    database: connected ? mongoose.connection.name || 'mongodb-atlas' : null,
    ...(dbError && !connected ? { error: dbError } : {})
  });
});

app.get('/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.json({
    ok: connected,
    status: connected ? 'ok' : dbStatus,
    readyState: mongoose.connection.readyState,
    ...(dbError && !connected ? { error: dbError } : {})
  });
});

app.use('/auth', authRoutes);
app.use('/members', memberRoutes);
app.use('/tasks', taskRoutes);
app.use('/categories', categoryRoutes);
app.use('/notifications', notificationRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.status || 500).json({ error: error.message || 'Internal server error' });
});

const connectDatabase = async () => {
  if (!process.env.MONGO_URI) {
    dbStatus = 'error';
    dbError = 'MONGO_URI is not configured';
    console.error('MONGO_URI is missing. Set it in TaskLens-se/.env or Render environment.');
    return;
  }

  try {
    dbStatus = 'connecting';
    dbError = null;
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000
    });
    await seedInitialData();
    dbStatus = 'ok';
    console.log('Connected to MongoDB Atlas and verified seed data');
  } catch (error) {
    dbStatus = 'error';
    dbError = error.message || 'Failed to connect to MongoDB Atlas';
    console.error('MongoDB connection error:', dbError);
  }
};

const start = async () => {
  app.listen(port, '0.0.0.0', () => {
    console.log(`TeamTask API listening on port ${port}`);
  });
  await connectDatabase();
};

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start TeamTask API:', error);
    process.exit(1);
  });
}

module.exports = app;
