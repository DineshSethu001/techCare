import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import morgan from 'morgan';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import routes from './routes/index.js';
import webhookRoutes from './routes/webhooks.routes.js';
import { cloudinaryEnabled } from './config/cloudinary.js';
import { LOCAL_UPLOAD_DIR } from './services/upload/storage.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.TRUST_PROXY > 0) app.set('trust proxy', env.TRUST_PROXY);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }));
  app.use(
    cors({
      origin(origin, cb) {
        // Same-origin and server-to-server calls (webhooks, curl) send no Origin header.
        if (!origin || env.CLIENT_URL.includes(origin)) return cb(null, true);
        return cb(null, false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    }),
  );

  // Raw body is kept for provider webhooks that sign the payload (Phase 3).
  app.use(
    express.json({
      limit: '100kb',
      verify: (req, _res, buf) => {
        if (req.originalUrl.startsWith('/api/webhooks')) req.rawBody = buf;
      },
    }),
  );
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(cookieParser());
  app.use(mongoSanitize()); // strips $ and . keys from body, query and params

  if (!env.isTest) app.use(morgan(env.isProd ? 'combined' : 'dev'));

  // Provider webhooks: signature-verified, not subject to the browser rate limit.
  app.use('/api/webhooks', webhookRoutes);
  app.use('/api', apiLimiter, routes);

  // Dev-only image fallback when Cloudinary is not configured.
  if (!cloudinaryEnabled && !env.isProd) {
    app.use(
      '/uploads',
      helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }),
      express.static(LOCAL_UPLOAD_DIR, { index: false, dotfiles: 'deny' }),
    );
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
