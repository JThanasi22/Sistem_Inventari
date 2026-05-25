import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import articleRoutes from './routes/articles.js';
import workOrderRoutes from './routes/workOrders.js';
import systemRoutes from './routes/system.js';
import { initShutdown, triggerShutdown } from './shutdown.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const LOCALHOST_DEV_ORIGIN = /^https?:\/\/localhost:517[3-9]$|^https?:\/\/localhost:5180$/;

function isAllowedOrigin(origin) {
  if (!origin) return true;
  const envOrigins = [
    process.env.CLIENT_URL,
    ...(process.env.CLIENT_URLS?.split(',').map((s) => s.trim()) ?? []),
  ].filter(Boolean);
  return envOrigins.includes(origin) || LOCALHOST_DEV_ORIGIN.test(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
  })
);
app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/work-orders', workOrderRoutes);
app.use('/api/system', systemRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Sistem Inventari API' });
});

function gracefulExit(server) {
  server.close(() => {
    mongoose.connection.close(false).finally(() => process.exit(0));
  });
}

async function start() {
  try {
    await connectDB();
    const server = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

    initShutdown(() => gracefulExit(server));

    process.on('SIGINT', triggerShutdown);
    process.on('SIGTERM', triggerShutdown);
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
