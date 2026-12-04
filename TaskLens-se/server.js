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
  res.json({
    name: 'TeamTask (TaskLens) MERN API',
    status: mongoose.connection.readyState === 1 ? 'ok' : 'connecting',
    database: mongoose.connection.name || 'mongodb-atlas'
  });
});

app.get('/health', (_req, res) => {
  res.json({
    ok: mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState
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

const start = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required. Set it in TaskLens-se/.env or the deployment environment.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  await seedInitialData();
  app.listen(port, '0.0.0.0', () => {
    console.log(`TeamTask API listening on port ${port}`);
  });
};

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start TeamTask API:', error);
    process.exit(1);
  });
}

module.exports = app;
