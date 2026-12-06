/**
 * Vercel serverless entry: runs the Express API as one function.
 * vercel.json rewrites every /api/* request here; req.url keeps the original
 * path, so the Express routes mounted at /api match as they do locally.
 *
 * The MongoDB connection is opened once per warm instance and reused.
 */
import { connectDB, isDBConnected } from '../server/src/config/db.js';
import { createApp } from '../server/src/app.js';

const app = createApp();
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

export default async function handler(req, res) {
  try {
    await ensureDB();
  } catch (err) {
    console.error('Database connection failed:', err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        success: false,
        error: { code: 'DB_UNAVAILABLE', message: 'Service temporarily unavailable' },
      }),
    );
    return;
  }
  return app(req, res);
}
