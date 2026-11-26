import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import userRouter from './routes/user.route.js';
import authRouter from './routes/auth.route.js';
import listingRouter from './routes/listing.route.js';
import uploadRouter from './routes/upload.route.js';
import dbConnect from './config/db.js';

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

// ---------- Database connection (serverless-safe) ----------
// Runs before every request. dbConnect() returns the cached connection
// if it already exists, so this is cheap. If the connection dropped,
// it re-establishes one. Any failure flows into the global error handler.
app.use(async (req, res, next) => {
  try {
    await dbConnect();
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

// ---------- 404 handler ----------
app.use((req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: 'Route not found',
  });
});

// ---------- Global error handler (must be last) ----------
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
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