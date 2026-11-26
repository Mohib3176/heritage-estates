import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import userRouter from './routes/user.route.js';
import authRouter from './routes/auth.route.js';
import listingRouter from './routes/listing.route.js';
import uploadRouter from './routes/upload.route.js';

dotenv.config();

const app = express();

// ---------- Core middleware ----------
app.use(express.json());
app.use(cookieParser());

// CORS — allow the deployed frontend origin (no trailing slash)
app.use(
  cors({
    origin: process.env.CLIENT_URL?.replace(/\/$/, ''),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  })
);

// ---------- Cached DB connection (serverless-safe, inlined) ----------
let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,           // fail fast instead of timing out
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,  // give Atlas a bit more time
    };
    cached.promise = mongoose.connect(process.env.MONGO, opts).then((m) => {
      console.log('Connected to MongoDB!');
      return m;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
  return cached.conn;
}

// Run connectDB() before every request.
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// ---------- Health check ----------
app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'Backend is running' });
});

// ---------- Routes ----------
app.use('/api/user', userRouter);
app.use('/api/auth', authRouter);
app.use('/api/listing', listingRouter);
app.use('/api/upload', uploadRouter);

// ---------- 404 ----------
app.use((req, res) => {
  res.status(404).json({ success: false, statusCode: 404, message: 'Route not found' });
});

// ---------- Global error handler ----------
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  console.error('[error]', err);
  return res.status(statusCode).json({ success: false, statusCode, message });
});

// ---------- Serverless export ----------
export default app;

// ---------- Local dev only ----------
if (process.env.VERCEL !== '1') {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server is running on port ${port}!`);
  });
}