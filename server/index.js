/**
 * Vercel entry for the `backend` service (see the root vercel.json).
 * Exports the Express app instead of listening; server.js stays the entry
 * for local development and long-running hosts.
 *
 * Vercel forwards the original path (/api/...), so the routes mounted at
 * /api in createApp() match as they do locally. The MongoDB connection is
 * opened once per warm instance and reused.
 */
import express from 'express';
import { connectDB, isDBConnected } from './src/config/db.js';
import { createApp } from './src/app.js';

let connecting = null;

function ensureDB() {
  if (isDBConnected()) return Promise.resolve();
  if (!connecting) {
    connecting = connectDB().catch((err) => {
      connecting = null; // let the next request retry
      throw err;
    });
  }
  return connecting;
}

const app = express();

app.use(async (req, res, next) => {
  try {
    await ensureDB();
    next();
  } catch (err) {
    console.error('Database connection failed:', err.message);
    // Same shape as errorHandler ({ message, code }) so the site can show the message.
    res.status(503).json({
      message: 'The service is temporarily unavailable. Please try again in a few minutes.',
      code: 'DB_UNAVAILABLE',
    });
  }
});

app.use(createApp());

export default app;
